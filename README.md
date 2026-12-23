# Phác: prototype frontend cho agent thiết kế in 3D

Giao diện mẫu (Next.js App Router + TypeScript) cho luồng:

**khách mô tả → agent xuất thiết kế → khách góp ý → agent sửa → khách duyệt → gửi xưởng in → xưởng in xong → giao hàng**

Toàn bộ chạy bằng **dữ liệu giả trong trình duyệt**, chưa có backend. Tên "Phác" chỉ là tên tạm.

Giao diện dựa trên [vercel/chatbot](https://github.com/vercel/chatbot) (Apache 2.0: theme, thanh bên, các thành phần shadcn/ui) và [prompt-kit](https://github.com/ibelick/prompt-kit) (MIT: ô nhập, tin nhắn, khung chat). Xem `THIRD_PARTY_NOTICES.md`.

## Chạy thử

```bash
npm install
npm run dev        # http://localhost:3000
# hoặc
npm run build && npm start
```

Cần Node 20 trở lên.

## Các trang

| Đường dẫn | Nội dung |
|---|---|
| `/` | Trang chủ: "Bạn sẽ tạo ra gì?", ô mô tả, 5 lựa chọn (In 3D, Arduino, Thiết kế mạch, Phụ tùng cơ khí, Sản phẩm đầy đủ), các mục Xem gần đây, Các dự án của tôi, Chia sẻ với tôi, Mẫu cộng đồng |
| `/studio` | Chat bên trái, bảng mẫu 3D bên phải (kiểu "artifact" của Vercel Chatbot): khung xem 3D, thanh kéo tham số, màu, vật liệu, kiểm tra in được, ước tính giá, chuyển qua lại giữa các phiên bản, khôi phục bản cũ, nút **Duyệt và đặt in** (chọn xưởng, số lượng, VietQR minh họa) |
| `/orders` | Danh sách đơn và dòng thời gian: Bản nháp → Đang chỉnh sửa → Đã duyệt → Đã gửi xưởng → Đang in → Đang giao → Đã nhận hàng |
| `/shop` | Cổng xưởng in: bảng Đơn mới / Đang in / Đã bàn giao, tải file STL, nhận hoặc từ chối đơn, nhập mã vận đơn |

Mọi thay đổi (duyệt ở studio, nhận đơn ở cổng xưởng, …) dùng chung một store phía client nên phản ánh ngay sang các trang khác. Tải lại trang sẽ về dữ liệu mẫu ban đầu.

## Agent giả lập

`src/lib/agent.ts` đọc góp ý tiếng Việt bằng luật đơn giản, ví dụ:

- "rộng hơn", "cao hơn", "dày hơn cho chắc", "mỏng hơn"
- "nghiêng 60 độ", "bỏ khe cáp" (giá đỡ điện thoại)
- "lục giác", "tròn" (hộp bút) · "3 lỗ", "vươn xa hơn" (móc treo)
- "màu đen", "xanh lá", "dùng PETG"

Mỗi lần sửa tạo một phiên bản mới kèm đoạn mã build123d minh họa (`generateCode` trong `src/lib/templates.ts`). Bản thật sẽ thay bằng LLM sinh mã CAD và chạy trên server.

## Cấu trúc

```
src/
  app/                 # các trang: /, /studio, /orders, /shop
  components/
    ui/                # shadcn/ui lấy từ vercel/chatbot (sidebar, button, dialog, …)
    prompt-kit/        # prompt-input, message, chat-container, … từ prompt-kit
    studio/            # chat-messages, design-artifact, design-inspector, approve-dialog
    icons.tsx          # icon Phosphor + logo Phác
    app-sidebar.tsx    # thanh bên kiểu Vercel Chatbot
    ModelCanvas.tsx    # khung xem 3D (react-three-fiber)
  lib/
    templates.ts       # 3 mẫu tham số: giá đỡ điện thoại, hộp bút, móc treo
    geometry.ts        # dựng mô hình three.js, tính thể tích, kích thước, giá ước tính
    agent.ts           # agent giả lập
    store.tsx          # state phía client (React context)
    mock.ts            # dữ liệu mẫu: dự án, đơn, xưởng
    exportStl.ts       # xuất STL ngay trong trình duyệt
```

## Phần còn là giả

- Agent: luật từ khóa, chưa gọi LLM, chưa chạy build123d thật.
- Kiểm tra in được và giá: ước tính từ thể tích mô hình three.js; bản thật lấy từ slicer CLI.
- Mã VietQR: hoa văn minh họa, không quét được. Bản thật dùng payOS hoặc SePay.
- Xưởng, mã vận đơn, khách hàng: dữ liệu mẫu, không phải thật.

## Backend

Kiến trúc backend và DB schema đề xuất: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Bước tiếp theo gợi ý

1. API FastAPI + worker build123d trong sandbox, trả về STL/GLB.
2. Thay `mockAgent` bằng LLM gọi tool "sửa tham số / sửa mã CAD".
3. Lưu dự án, phiên bản, đơn vào Postgres; file lên S3/R2.
4. Webhook thanh toán VietQR và vận chuyển (GHN/GHTK).
