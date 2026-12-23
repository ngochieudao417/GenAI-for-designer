import type { CategoryId, TemplateId } from "./types";

export interface Category {
  id: CategoryId;
  label: string;
  desc: string;
  placeholder: string;
  /** Mẫu tham số dùng trong bản demo; null = agent mảng này chưa có trong prototype */
  template: TemplateId | null;
}

export const CATEGORIES: Category[] = [
  {
    id: "print3d",
    label: "In 3D",
    desc: "Tạo mô hình in 3D từ văn bản hoặc hình ảnh",
    placeholder: "Ví dụ: giá đỡ điện thoại vừa máy có ốp, nghiêng 60 độ, màu đen…",
    template: null, // tự chọn theo mô tả
  },
  {
    id: "arduino",
    label: "Arduino",
    desc: "Tạo sơ đồ mã Arduino/ESP32 và đấu dây",
    placeholder: "Ví dụ: ESP32 đọc cảm biến nhiệt độ DHT22 và gửi lên điện thoại…",
    template: null,
  },
  {
    id: "circuit",
    label: "Thiết kế mạch",
    desc: "Thiết kế mạch với sơ đồ đấu dây và mô phỏng",
    placeholder: "Ví dụ: mạch đèn LED tự sáng khi trời tối, chạy pin 9V…",
    template: null,
  },
  {
    id: "mechanical",
    label: "Phụ tùng cơ khí",
    desc: "Tạo bánh răng, vòng bi và các bộ phận cơ khí",
    placeholder: "Ví dụ: bánh răng 24 răng, module 1.5, lỗ trục 5 mm…",
    template: "spur-gear",
  },
  {
    id: "product",
    label: "Sản phẩm đầy đủ",
    desc: "Xây dựng sản phẩm phần cứng hoàn chỉnh với phân tích AI",
    placeholder: "Ví dụ: máy cho mèo ăn tự động, hẹn giờ qua điện thoại…",
    template: null,
  },
];

/** Các mảng đã có agent chạy được trong bản demo */
export const LIVE_CATEGORIES: CategoryId[] = ["print3d", "mechanical"];

export const categoryOf = (id?: CategoryId) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
