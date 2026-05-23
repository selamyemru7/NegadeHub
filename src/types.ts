export enum UserRole {
  RETAILER = 'RETAILER',
  SUPPLIER = 'SUPPLIER',
  DELIVERY_AGENT = 'DELIVERY_AGENT',
  ADMIN = 'ADMIN'
}

export enum SupplierVerificationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface UserProfile {
  uid: string;
  phoneNumber: string;
  role: UserRole;
  displayName: string;
  shopName?: string;
  address?: string;
  businessLicenseUrl?: string;
  isVerified: boolean;
  isSuspended?: boolean;
  verificationStatus?: SupplierVerificationStatus | null;
  verificationNote?: string | null;
  verificationRequestedAt?: string | null;
  verificationReviewedAt?: string | null;
  verificationReviewedBy?: string | null;
  createdAt: string;
}

export interface Product {
  productId: string;
  supplierId: string;
  supplierName?: string;
  name: string;
  description: string;
  category: string;
  price: number;
  unit: string;
  stock: number;
  moq: number;
  images: string[];
  updatedAt: string;
}

export enum OrderStatus {
  PLACED = 'PLACED',
  CONFIRMED = 'CONFIRMED',
  PACKED = 'PACKED',
  DISPATCHED = 'DISPATCHED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}

export interface OrderItem {
  productId: string;
  supplierId: string;
  name: string;
  price: number;
  quantity: number;
  unit: string;
  image?: string;
  moq?: number;
  stock?: number;
}

export interface Order {
  orderId: string;
  retailerId: string;
  supplierId: string;
  items: OrderItem[];
  totalAmount: number;
  commission: number;
  status: OrderStatus;
  paymentMethod: 'COD' | 'TELEBIRR' | 'CBEBIRR';
  deliveryAddress: string;
  deliveryTime: string;
  deliveryAgentId?: string;
  createdAt: string;
  updatedAt: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}
