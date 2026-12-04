export type MenuCategory =
  | "Biryani"
  | "Tandoori & Kebabs"
  | "Curries & Mains"
  | "Indo-Chinese"
  | "Breads & Soups";

export type DietaryType = "veg" | "non-veg";

export type TasteTag = "Popular" | "Chef's Special" | "Spicy" | "Comforting";

export interface MenuItem {
  id: string;
  name: string;
  hindiName?: string;
  category: MenuCategory;
  dietary: DietaryType;
  price: number;
  description: string;
  image: string;
  available: boolean;
  tags: TasteTag[];
  spiceLevel?: 1 | 2 | 3;
  isFeatured?: boolean;
  prepNote?: string;
}

export type TableStatus = "available" | "occupied" | "reserved";

export interface RestaurantTable {
  id: string; // e.g., "T01"
  label: string; // e.g., "Table 01"
  seats: number;
  zone: "Main Hall" | "Family Lounge" | "Garden Window";
  status: TableStatus;
  tablePin?: string; // 4-digit verification code printed on table tent (staff-only in API)
  qrVersion?: number; // incremented on rotation to invalidate stale QR sessions
  qrSig?: string; // signed QR token returned only to authenticated staff
}

export type BookingStatus = "pending" | "confirmed" | "declined";

export interface BookingRequest {
  id: string;
  referenceCode: string;
  guestName: string;
  phone: string;
  guests: number;
  date: string;
  timeSlot: string;
  seatingPreference: string;
  notes?: string;
  status: BookingStatus;
  assignedTable?: string;
  createdAt: string;
}

export interface TableAssistanceRequest {
  id: string;
  tableId: string;
  type: "assistance" | "water" | "bill" | "order";
  details: string;
  items?: { name: string; quantity: number; price: number }[];
  status: "open" | "resolved";
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  badge: string;
  rating: number;
  quote: string;
  dishMentioned: string;
  bgClass: string;
}
