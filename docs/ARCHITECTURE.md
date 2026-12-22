# Kiến trúc backend và DB schema

Tài liệu đề xuất cho bản MVP. Frontend trong repo này hiện chạy bằng dữ liệu giả (`src/lib/mock.ts`, `src/lib/agent.ts`); các phần dưới đây là thứ sẽ thay thế chúng.

## Tổng quan

```mermaid
flowchart LR
  subgraph Client
    Web[Next.js<br/>khách + cổng xưởng]
  end
  subgraph Backend
    API[FastAPI<br/>REST + SSE]
    Agent[Agent LLM<br/>tool calling]
    Q[(Redis queue)]
    W[CAD worker<br/>build123d sandbox]
  end
  DB[(Postgres)]
  S3[(R2 / S3<br/>STL, GLB, ảnh)]
  Pay[payOS / SePay<br/>VietQR]
  Ship[GHN / GHTK]

  Web -- REST, SSE --> API
  API --> Agent
  Agent -- update_params / write_cad_code --> API
  API -- enqueue --> Q --> W
  W -- STL, GLB --> S3
  W -- checks, grams, giá --> DB
  API <--> DB
  Pay -- webhook --> API
  Ship -- webhook --> API
```

| Thành phần | Công nghệ | Việc làm |
|---|---|---|
| Frontend | Next.js (repo này) | Chat, khung xem 3D, duyệt đơn, cổng xưởng. Nhận tin nhắn agent qua SSE. |
| API | FastAPI (Python) | Đăng nhập, dự án, phiên bản, đơn hàng, webhook. Python vì build123d là thư viện Python. |
| Agent | LLM có tool calling | `update_params` (đổi tham số mẫu có sẵn) hoặc `write_cad_code` (khi mẫu không đủ). Mỗi lần sửa tạo một phiên bản và một job. |
| CAD worker | Redis + Arq/Celery, container không mạng | Chạy build123d, xuất STL/GLB; kiểm tra bằng trimesh (kín, vừa bàn in, thành ≥ 1.0 mm); chạy slicer CLI (PrusaSlicer/OrcaSlicer) lấy gram, thời gian, giá. |
| Lưu trữ | Postgres, Cloudflare R2 hoặc S3 | Dữ liệu và file mô hình. |
| Thanh toán | payOS hoặc SePay | Tạo mã VietQR, webhook báo tiền về → đơn chuyển sang `approved`. |
| Vận chuyển | GHN hoặc GHTK | Webhook trạng thái giao hàng → `shipped`, `delivered`. |
| Xưởng | Giai đoạn đầu báo qua Zalo bằng tay | Sau đó dùng cổng xưởng `/shop`. |

## Luồng chính

1. Khách gửi mô tả → API tạo `project`, gọi agent.
2. Agent trả tham số hoặc mã CAD → API tạo `design_version` (chưa có file) và `cad_job`.
3. Worker chạy job → lưu STL/GLB, ghi `checks`, `grams`, `print_minutes`, `price_vnd` vào phiên bản → API đẩy sự kiện SSE cho frontend.
4. Khách góp ý hoặc kéo thanh tham số → lặp lại bước 2–3, mỗi lần một phiên bản mới.
5. Khách duyệt → tạo `order` trỏ tới đúng phiên bản đó, tạo `payment` VietQR.
6. Webhook thanh toán → `order_events`: `approved`, rồi `sent` (gửi xưởng).
7. Xưởng nhận đơn → `printing`; in xong nhập mã vận đơn → `shipments`, `shipped`.
8. Webhook vận chuyển → `delivered`.

## DB schema (Postgres)

```sql
create type user_role      as enum ('customer', 'shop', 'admin');
create type project_status as enum ('draft', 'revising', 'approved');
create type order_status   as enum ('draft', 'revising', 'approved', 'sent', 'printing', 'shipped', 'delivered', 'cancelled');
create type job_status     as enum ('queued', 'running', 'done', 'failed');

create table users (
  id          uuid primary key default gen_random_uuid(),
  role        user_role not null default 'customer',
  name        text not null,
  phone       text,
  email       text unique,
  created_at  timestamptz not null default now()
);

create table shops (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references users(id),
  name        text not null,
  city        text not null,
  printers    text,
  materials   text[] not null default '{PLA}',
  rating      numeric(2,1),
  active      boolean not null default true
);

create table projects (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references users(id),
  title              text not null,
  template           text not null,            -- phone-stand | pen-holder | wall-hook | custom
  prompt             text not null,
  status             project_status not null default 'draft',
  current_version_id uuid,                     -- FK thêm sau khi có design_versions
  created_at         timestamptz not null default now()
);

-- Không bao giờ UPDATE nội dung thiết kế: mỗi lần sửa là một dòng mới.
create table design_versions (
  id             uuid primary key default gen_random_uuid(),
  project_id     uuid not null references projects(id) on delete cascade,
  n              int  not null,
  params         jsonb not null,
  color          text not null,
  material       text not null,               -- PLA | PETG
  cad_code       text,
  author         text not null,               -- agent | user
  note           text,
  stl_key        text,                        -- đường dẫn trong R2/S3, null khi job chưa xong
  glb_key        text,
  checks         jsonb,                       -- {watertight, fits_bed, min_wall_mm, ...}
  grams          numeric(8,1),
  print_minutes  int,
  price_vnd      int,
  created_at     timestamptz not null default now(),
  unique (project_id, n)
);
alter table projects
  add constraint projects_current_version_fk foreign key (current_version_id) references design_versions(id);

create table messages (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references projects(id) on delete cascade,
  role        text not null,                  -- user | agent
  text        text not null,
  version_id  uuid references design_versions(id),
  created_at  timestamptz not null default now()
);

create table cad_jobs (
  id           uuid primary key default gen_random_uuid(),
  version_id   uuid not null references design_versions(id) on delete cascade,
  status       job_status not null default 'queued',
  error        text,
  started_at   timestamptz,
  finished_at  timestamptz
);

create table orders (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique,          -- DH-1046
  project_id    uuid not null references projects(id),
  version_id    uuid not null references design_versions(id),  -- phiên bản đã duyệt, cố định
  user_id       uuid not null references users(id),
  shop_id       uuid references shops(id),
  quantity      int  not null check (quantity > 0),
  price_vnd     int  not null,
  ship_vnd      int  not null default 0,
  status        order_status not null default 'approved',
  ship_address  jsonb not null,
  created_at    timestamptz not null default now()
);

-- Nguồn cho dòng thời gian đơn. orders.status chỉ là bản sao trạng thái mới nhất.
create table order_events (
  id        bigserial primary key,
  order_id  uuid not null references orders(id) on delete cascade,
  status    order_status not null,
  note      text,
  actor_id  uuid references users(id),
  at        timestamptz not null default now()
);

create table payments (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references orders(id),
  provider    text not null,                   -- payos | sepay
  amount_vnd  int  not null,
  ref         text not null unique,            -- mã giao dịch / nội dung chuyển khoản
  status      text not null default 'pending', -- pending | paid | failed | refunded
  paid_at     timestamptz,
  raw         jsonb                             -- payload webhook gốc
);

create table shipments (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references orders(id),
  carrier     text not null,                   -- ghn | ghtk | viettelpost
  tracking    text not null,
  status      text not null,
  raw         jsonb,
  updated_at  timestamptz not null default now()
);

create index on projects (user_id, created_at desc);
create index on messages (project_id, created_at);
create index on design_versions (project_id, n desc);
create index on orders (shop_id, status);
create index on order_events (order_id, at);
```

### Vì sao thiết kế như vậy

- **Phiên bản bất biến:** `orders.version_id` trỏ tới đúng phiên bản khách đã duyệt và trả tiền, nên file gửi xưởng không thể bị đổi sau đó. Khôi phục bản cũ = tạo phiên bản mới với cùng tham số.
- **Sự kiện đơn tách riêng:** `order_events` lưu mọi lần đổi trạng thái kèm người thực hiện, đủ để vẽ dòng thời gian và đối soát khi có tranh chấp.
- **Webhook idempotent:** `payments.ref` và `shipments.tracking` là khóa để bỏ qua webhook gửi trùng.
- **Job tách khỏi phiên bản:** một phiên bản có thể chạy lại job khi worker lỗi mà không tạo phiên bản mới.

## Ánh xạ từ prototype

| Prototype (`src/lib`) | Backend |
|---|---|
| `Project`, `Version`, `Message` trong `types.ts` | `projects`, `design_versions`, `messages` |
| `Order`, `OrderEvent` | `orders`, `order_events` |
| `Shop` trong `mock.ts` | `shops` |
| `mockAgent()` trong `agent.ts` | Agent LLM + tool `update_params` |
| `computeMetrics()` trong `geometry.ts` | Worker CAD + slicer CLI |
| `generateCode()` trong `templates.ts` | `design_versions.cad_code` do agent sinh |
| `StoreProvider` trong `store.tsx` | Gọi API (ví dụ TanStack Query) + SSE |

## Chưa quyết

- LLM nào và có cần mô hình riêng cho việc sinh mã CAD.
- Arq hay Celery cho hàng đợi.
- Cách cách ly worker (gVisor, Firecracker hay container không mạng, giới hạn CPU/RAM/thời gian).
- Phí nền tảng (prototype đang dùng 15%) và cách chia tiền cho xưởng.
