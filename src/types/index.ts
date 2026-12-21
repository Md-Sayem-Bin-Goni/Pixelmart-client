export type UserRole = "buyer" | "seller" | "admin";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  isBlocked?: boolean;
  phone?: string;
  bio?: string;
  storeName?: string;
  createdAt?: string;
}

export type ProductStatus = "pending" | "approved" | "rejected" | "archived";

export interface Product {
  _id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  description?: string;
  version?: string;
  thumbnailUrl: string;
  previewImages: string[];
  fileType: string;
  fileSize: string;
  price: number;
  discountPrice?: number | null;
  tags: string[];
  sellerId: string;
  sellerName: string;
  status: ProductStatus;
  rejectionReason?: string;
  totalSales: number;
  salesCount?: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type PaymentGateway = "stripe" | "sslcommerz" | "demo";

export interface OrderItem {
  productId: string;
  productName: string;
  thumbnailUrl: string;
  fileType: string;
  sellerId: string;
  sellerName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  platformFee: number;
  sellerNetAmount: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  items: OrderItem[];
  subtotal: number;
  platformCommissionTotal: number;
  sellerPayoutTotal: number;
  currency: "USD" | "BDT";
  paymentGateway: PaymentGateway;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  paidAt?: string;
  createdAt: string;
}

export interface Review {
  _id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}