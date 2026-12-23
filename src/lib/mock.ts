import type { Order, Project, Shop } from "./types";
import { TEMPLATES, generateCode } from "./templates";

export const SHOPS: Shop[] = [
  { id: "shop-hn", name: "In 3D Cầu Giấy", city: "Hà Nội", printers: "6 máy FDM · Bambu, Prusa", rating: 4.8 },
  { id: "shop-hcm", name: "In 3D Quận 7", city: "TP.HCM", printers: "4 máy FDM · Creality K1", rating: 4.6 },
  { id: "shop-dn", name: "In 3D Hải Châu", city: "Đà Nẵng", printers: "3 máy FDM · Prusa MK4", rating: 4.7 },
];

const stand = TEMPLATES["phone-stand"].defaults;

const v1 = { params: { ...stand }, color: "#f97316", material: "PLA" as const };
const v2 = { params: { ...stand, angle: 60, width: 92 }, color: "#f97316", material: "PLA" as const };
const v3 = { params: { ...stand, angle: 60, width: 92, cableSlot: true, thickness: 4.6 }, color: "#27272a", material: "PLA" as const };

export const SEED_PROJECTS: Project[] = [
  {
    id: "p-stand",
    title: "Giá đỡ điện thoại cho bàn làm việc",
    template: "phone-stand",
    prompt: "Mình cần giá đỡ điện thoại để bàn, vừa iPhone 15 Pro Max có ốp, xem video được.",
    createdAt: "2026-12-21T02:10:00.000Z",
    status: "revising",
    activeVersionN: 3,
    working: v3,
    versions: [
      { id: "v-s1", n: 1, ...v1, note: "Bản đầu: góc 65°, rộng 80 mm", author: "agent", createdAt: "2026-12-21T02:10:40.000Z" },
      { id: "v-s2", n: 2, ...v2, note: "Rộng 92 mm cho máy có ốp, góc 60°", author: "agent", createdAt: "2026-12-21T02:14:05.000Z" },
      { id: "v-s3", n: 3, ...v3, note: "Màu đen, dày thành 4.6 mm", author: "agent", createdAt: "2026-12-21T02:18:30.000Z" },
    ],
    messages: [
      { id: "m1", role: "user", text: "Mình cần giá đỡ điện thoại để bàn, vừa iPhone 15 Pro Max có ốp, xem video được.", createdAt: "2026-12-21T02:10:00.000Z" },
      {
        id: "m2",
        role: "agent",
        text: "Bản đầu: đế 90 mm, tựa lưng nghiêng 65° để xem video, có khe luồn cáp sạc ở gờ trước. In PLA, không cần support.",
        versionN: 1,
        changes: ["Rộng 80 mm", "Góc 65°", "Khe cáp 14 mm"],
        code: generateCode("phone-stand", v1),
        createdAt: "2026-12-21T02:10:40.000Z",
      },
      { id: "m3", role: "user", text: "Máy mình có ốp dày, làm rộng hơn chút và nghiêng 60 độ thôi.", createdAt: "2026-12-21T02:13:50.000Z" },
      {
        id: "m4",
        role: "agent",
        text: "Nới lên 92 mm cho vừa máy có ốp, góc giảm còn 60°.",
        versionN: 2,
        changes: ["Rộng 80 → 92 mm", "Góc 65° → 60°"],
        code: generateCode("phone-stand", v2),
        createdAt: "2026-12-21T02:14:05.000Z",
      },
      { id: "m5", role: "user", text: "Cho màu đen và chắc chắn hơn nhé.", createdAt: "2026-12-21T02:18:10.000Z" },
      {
        id: "m6",
        role: "agent",
        text: "Đổi sang PLA đen, thành dày lên 4.6 mm. Ưng rồi thì bấm Duyệt và đặt in.",
        versionN: 3,
        changes: ["Màu cam → đen", "Độ dày 4 → 4.6 mm"],
        code: generateCode("phone-stand", v3),
        createdAt: "2026-12-21T02:18:30.000Z",
      },
    ],
  },
  {
    id: "p-pen",
    title: "Hộp bút lục giác",
    template: "pen-holder",
    prompt: "Hộp đựng bút lục giác, màu xanh lá",
    createdAt: "2026-12-19T08:00:00.000Z",
    status: "approved",
    orderId: "o-1042",
    activeVersionN: 1,
    working: { params: { ...TEMPLATES["pen-holder"].defaults }, color: "#10b981", material: "PLA" },
    versions: [
      { id: "v-p1", n: 1, params: { ...TEMPLATES["pen-holder"].defaults }, color: "#10b981", material: "PLA", note: "Lục giác, Ø75 × 100 mm", author: "agent", createdAt: "2026-12-19T08:00:30.000Z" },
    ],
    messages: [
      { id: "pm1", role: "user", text: "Hộp đựng bút lục giác, màu xanh lá", createdAt: "2026-12-19T08:00:00.000Z" },
      {
        id: "pm2",
        role: "agent",
        text: "Hộp bút lục giác Ø75 × 100 mm, thành 2.4 mm, đáy 3 mm. In PLA xanh lá mất khoảng 1 tiếng.",
        versionN: 1,
        changes: ["Lục giác", "Ø75 × 100 mm"],
        code: generateCode("pen-holder", { params: { ...TEMPLATES["pen-holder"].defaults }, color: "#10b981", material: "PLA" }),
        createdAt: "2026-12-19T08:00:30.000Z",
      },
    ],
  },
  {
    id: "p-hook",
    title: "Móc treo tai nghe",
    template: "wall-hook",
    prompt: "Móc treo tai nghe dán cạnh bàn",
    createdAt: "2026-12-16T03:00:00.000Z",
    status: "approved",
    orderId: "o-1038",
    activeVersionN: 1,
    working: { params: { ...TEMPLATES["wall-hook"].defaults, reach: 45 }, color: "#64748b", material: "PETG" },
    versions: [
      { id: "v-h1", n: 1, params: { ...TEMPLATES["wall-hook"].defaults, reach: 45 }, color: "#64748b", material: "PETG", note: "Vươn 45 mm cho quai tai nghe", author: "agent", createdAt: "2026-12-16T03:00:30.000Z" },
    ],
    messages: [
      { id: "hm1", role: "user", text: "Móc treo tai nghe dán cạnh bàn", createdAt: "2026-12-16T03:00:00.000Z" },
      {
        id: "hm2",
        role: "agent",
        text: "Móc vươn 45 mm, vừa quai tai nghe chụp tai, 2 lỗ vít bắt cạnh bàn. Dùng PETG vì chịu lực tốt hơn PLA.",
        versionN: 1,
        changes: ["Vươn 45 mm", "PETG xám"],
        createdAt: "2026-12-16T03:00:30.000Z",
      },
    ],
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: "o-1042",
    code: "DH-1042",
    projectId: "p-pen",
    title: "Hộp bút lục giác",
    template: "pen-holder",
    design: SEED_PROJECTS[1].working,
    versionN: 1,
    quantity: 2,
    price: 98000,
    grams: 38,
    hours: 3.4,
    shopId: "shop-hn",
    status: "printing",
    customer: { name: "Bạn", city: "Hà Nội" },
    events: [
      { status: "draft", at: "2026-12-19T08:00:30.000Z", note: "Phiên bản 1" },
      { status: "approved", at: "2026-12-19T08:05:00.000Z", note: "Đã thanh toán qua VietQR" },
      { status: "sent", at: "2026-12-19T08:05:10.000Z", note: "Gửi In 3D Cầu Giấy" },
      { status: "printing", at: "2026-12-19T09:30:00.000Z", note: "Máy #3 · PLA xanh lá" },
    ],
  },
  {
    id: "o-1038",
    code: "DH-1038",
    projectId: "p-hook",
    title: "Móc treo tai nghe",
    template: "wall-hook",
    design: SEED_PROJECTS[2].working,
    versionN: 1,
    quantity: 1,
    price: 45000,
    grams: 14,
    hours: 1.3,
    shopId: "shop-hn",
    status: "shipped",
    tracking: "GHN-8K2P-41X7",
    customer: { name: "Bạn", city: "Hà Nội" },
    events: [
      { status: "draft", at: "2026-12-16T03:00:30.000Z", note: "Phiên bản 1" },
      { status: "approved", at: "2026-12-16T03:02:00.000Z", note: "Đã thanh toán qua VietQR" },
      { status: "sent", at: "2026-12-16T03:02:10.000Z", note: "Gửi In 3D Cầu Giấy" },
      { status: "printing", at: "2026-12-16T05:00:00.000Z" },
      { status: "shipped", at: "2026-12-17T02:30:00.000Z", note: "GHN · mã GHN-8K2P-41X7" },
    ],
  },
  {
    id: "o-1045",
    code: "DH-1045",
    title: "Giá đỡ máy tính bảng",
    template: "phone-stand",
    design: { params: { ...stand, width: 118, backHeight: 135, angle: 70, thickness: 5 }, color: "#f5f5f4", material: "PETG" },
    versionN: 2,
    quantity: 1,
    price: 132000,
    grams: 61,
    hours: 5.5,
    shopId: "shop-hn",
    status: "sent",
    customer: { name: "Chị Lan", city: "Hà Nội" },
    events: [
      { status: "draft", at: "2026-12-22T01:40:00.000Z", note: "Phiên bản 1" },
      { status: "revising", at: "2026-12-22T01:46:00.000Z", note: "Phiên bản 2: rộng 118 mm" },
      { status: "approved", at: "2026-12-22T01:50:00.000Z", note: "Đã thanh toán qua VietQR" },
      { status: "sent", at: "2026-12-22T01:50:12.000Z", note: "Gửi In 3D Cầu Giấy" },
    ],
  },
  {
    id: "o-1031",
    code: "DH-1031",
    title: "Hộp bút tròn để bàn",
    template: "pen-holder",
    design: { params: { ...TEMPLATES["pen-holder"].defaults, sides: 64, diameter: 82 }, color: "#0ea5e9", material: "PLA" },
    versionN: 1,
    quantity: 3,
    price: 156000,
    grams: 52,
    hours: 4.7,
    shopId: "shop-hn",
    status: "delivered",
    tracking: "GHTK-55102",
    customer: { name: "Anh Minh", city: "Hà Nội" },
    events: [
      { status: "draft", at: "2026-12-10T04:00:00.000Z" },
      { status: "approved", at: "2026-12-10T04:10:00.000Z", note: "Đã thanh toán qua VietQR" },
      { status: "sent", at: "2026-12-10T04:10:08.000Z" },
      { status: "printing", at: "2026-12-10T07:00:00.000Z" },
      { status: "shipped", at: "2026-12-11T03:00:00.000Z", note: "GHTK · mã GHTK-55102" },
      { status: "delivered", at: "2026-12-12T09:20:00.000Z" },
    ],
  },
];

const gear = TEMPLATES["spur-gear"].defaults;

/** Dự án người khác chia sẻ (mục "Chia sẻ với tôi") */
export const SHARED_PROJECTS: Project[] = [
  {
    id: "p-shared-gear",
    title: "Bánh răng cho xe robot",
    template: "spur-gear",
    category: "mechanical",
    sharedBy: "Quang",
    prompt: "Bánh răng 24 răng module 1.5 cho xe robot, lỗ trục 5 mm",
    createdAt: "2026-12-20T09:00:00.000Z",
    status: "revising",
    activeVersionN: 2,
    working: { params: { ...gear, teeth: 24, module: 1.5, bore: 5 }, color: "#27272a", material: "PETG" },
    versions: [
      { id: "v-sg1", n: 1, params: { ...gear }, color: "#27272a", material: "PLA", note: "Bản đầu", author: "agent", createdAt: "2026-12-20T09:00:30.000Z" },
      { id: "v-sg2", n: 2, params: { ...gear, teeth: 24, module: 1.5, bore: 5 }, color: "#27272a", material: "PETG", note: "24 răng, module 1.5, PETG", author: "agent", createdAt: "2026-12-20T09:06:00.000Z" },
    ],
    messages: [
      { id: "sg-m1", role: "user", text: "Bánh răng 24 răng module 1.5 cho xe robot, lỗ trục 5 mm", createdAt: "2026-12-20T09:00:00.000Z" },
      { id: "sg-m2", role: "agent", text: "Bánh răng 24 răng, module 1.5, lỗ trục 5 mm. Dùng PETG cho bền khi chạy lâu.", versionN: 2, changes: ["24 răng", "Module 1.5", "PETG"], createdAt: "2026-12-20T09:06:00.000Z" },
    ],
  },
  {
    id: "p-shared-stand",
    title: "Giá đỡ máy tính bảng phòng họp",
    template: "phone-stand",
    category: "print3d",
    sharedBy: "Lan",
    prompt: "Giá đỡ máy tính bảng cho phòng họp, màu trắng",
    createdAt: "2026-12-18T02:00:00.000Z",
    status: "draft",
    activeVersionN: 1,
    working: { params: { ...stand, width: 118, backHeight: 135, angle: 70, thickness: 5 }, color: "#f5f5f4", material: "PETG" },
    versions: [
      { id: "v-ss1", n: 1, params: { ...stand, width: 118, backHeight: 135, angle: 70, thickness: 5 }, color: "#f5f5f4", material: "PETG", note: "Rộng 118 mm, góc 70°", author: "agent", createdAt: "2026-12-18T02:00:40.000Z" },
    ],
    messages: [
      { id: "ss-m1", role: "user", text: "Giá đỡ máy tính bảng cho phòng họp, màu trắng", createdAt: "2026-12-18T02:00:00.000Z" },
      { id: "ss-m2", role: "agent", text: "Bản đầu: rộng 118 mm, tựa cao 135 mm, dựng 70° cho dễ nhìn khi họp.", versionN: 1, createdAt: "2026-12-18T02:00:40.000Z" },
    ],
  },
];

export interface CommunityTemplate {
  id: string;
  title: string;
  author: string;
  uses: number;
  category: import("./types").CategoryId;
  template: import("./types").TemplateId;
  prompt: string;
  design: import("./types").DesignState;
}

/** Mẫu cộng đồng (mục "Mẫu"): người dùng chia sẻ để người khác lấy ý tưởng */
export const COMMUNITY_TEMPLATES: CommunityTemplate[] = [
  {
    id: "t-gear-20",
    title: "Bánh răng 20 răng cho động cơ N20",
    author: "@makerhanoi",
    uses: 312,
    category: "mechanical",
    template: "spur-gear",
    prompt: "Bánh răng 20 răng module 1 cho trục động cơ N20 (3 mm)",
    design: { params: { ...gear, teeth: 20, module: 1, thickness: 5, bore: 3 }, color: "#e11d48", material: "PETG" },
  },
  {
    id: "t-stand-desk",
    title: "Giá đỡ điện thoại có khe sạc",
    author: "@phac",
    uses: 1204,
    category: "print3d",
    template: "phone-stand",
    prompt: "Giá đỡ điện thoại để bàn có khe luồn cáp sạc, nghiêng 62 độ",
    design: { params: { ...stand, angle: 62 }, color: "#0ea5e9", material: "PLA" },
  },
  {
    id: "t-pen-oct",
    title: "Cốc bút bát giác",
    author: "@deskgoods",
    uses: 486,
    category: "print3d",
    template: "pen-holder",
    prompt: "Cốc đựng bút bát giác cao 110 mm",
    design: { params: { ...TEMPLATES["pen-holder"].defaults, sides: 8, height: 110 }, color: "#f5f5f4", material: "PLA" },
  },
  {
    id: "t-hook-bag",
    title: "Móc treo túi cạnh bàn",
    author: "@tuan.prints",
    uses: 227,
    category: "print3d",
    template: "wall-hook",
    prompt: "Móc treo túi bắt vít cạnh bàn, vươn 50 mm, 3 lỗ vít",
    design: { params: { ...TEMPLATES["wall-hook"].defaults, reach: 50, holes: 3, thickness: 7 }, color: "#27272a", material: "PETG" },
  },
  {
    id: "t-gear-big",
    title: "Bánh răng 48 răng giảm tốc",
    author: "@robotclub",
    uses: 158,
    category: "mechanical",
    template: "spur-gear",
    prompt: "Bánh răng 48 răng module 1.5 để giảm tốc, lỗ trục 8 mm",
    design: { params: { ...gear, teeth: 48, module: 1.5, thickness: 6, bore: 8 }, color: "#10b981", material: "PETG" },
  },
  {
    id: "t-stand-tab",
    title: "Giá đỡ máy tính bảng dựng đứng",
    author: "@phac",
    uses: 640,
    category: "print3d",
    template: "phone-stand",
    prompt: "Giá đỡ máy tính bảng dựng đứng, rộng 120 mm",
    design: { params: { ...stand, width: 120, backHeight: 135, angle: 74, thickness: 5 }, color: "#52525b", material: "PETG" },
  },
];
