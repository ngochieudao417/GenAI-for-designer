export type TemplateId = "phone-stand" | "pen-holder" | "wall-hook" | "spur-gear";
export type CategoryId = "print3d" | "arduino" | "circuit" | "mechanical" | "product";
export type Material = "PLA" | "PETG";
export type ParamValue = number | boolean;
export type Params = Record<string, ParamValue>;

export interface DesignState {
  params: Params;
  color: string;
  material: Material;
}

export interface Version extends DesignState {
  id: string;
  n: number;
  note: string;
  author: "agent" | "user";
  createdAt: string;
}

export interface Message {
  id: string;
  role: "user" | "agent";
  text: string;
  versionN?: number;
  changes?: string[];
  code?: string;
  createdAt: string;
}

export type ProjectStatus = "draft" | "revising" | "approved";

export interface Project {
  id: string;
  title: string;
  template: TemplateId;
  category?: CategoryId;
  /** Người chia sẻ dự án (mục "Chia sẻ với tôi") */
  sharedBy?: string;
  prompt: string;
  versions: Version[];
  activeVersionN: number;
  working: DesignState;
  messages: Message[];
  status: ProjectStatus;
  orderId?: string;
  createdAt: string;
}

export type OrderStatus =
  | "draft"
  | "revising"
  | "approved"
  | "sent"
  | "printing"
  | "shipped"
  | "delivered";

export interface OrderEvent {
  status: OrderStatus;
  at: string;
  note?: string;
}

export interface Order {
  id: string;
  code: string;
  projectId?: string;
  title: string;
  template: TemplateId;
  design: DesignState;
  versionN: number;
  quantity: number;
  price: number;
  grams: number;
  hours: number;
  shopId: string;
  status: OrderStatus;
  events: OrderEvent[];
  tracking?: string;
  customer: { name: string; city: string };
}

export interface Shop {
  id: string;
  name: string;
  city: string;
  printers: string;
  rating: number;
}
