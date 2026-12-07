import type { Role, OrderChannel, OrderStatus, PaymentMethod, PaymentStatus, ExpenseCategory } from "@prisma/client";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: Role;
  isActive: boolean;
  createdAt?: string | Date;
}

export interface BookDTO {
  id: string;
  title: string;
  slug: string;
  isbn: string;
  author: string;
  publisher: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  price: number;
  discountPrice: number | null;
  effectivePrice: number;
  description: string;
  coverImage: string | null;
  isFeatured: boolean;
  isBestseller: boolean;
  isArchived: boolean;
  totalStock: number;
  createdAt: string;
}

export interface CartItem {
  bookId: string;
  title: string;
  slug: string;
  author: string;
  isbn: string;
  coverImage: string | null;
  price: number;
  maxStock: number;
  quantity: number;
}

export interface OrderSummaryDTO {
  id: string;
  orderNumber: string;
  channel: OrderChannel;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  discount: number;
  tax: number;
  shippingCost: number;
  total: number;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  shippingAddress: string | null;
  shippingCity: string | null;
  createdAt: string;
}

export type ExpenseCategoryType = ExpenseCategory;
