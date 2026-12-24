export interface CategoryDTO {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  productCount?: number;
}

export interface ProductDTO {
  id: number;
  name: string;
  slug: string;
  description: string;
  originalPrice: number;
  discountedPrice: number | null;
  imageUrl: string;
  gallery: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  isTrending: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  categoryId: number;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  createdAt: string;
}

export interface ReviewDTO {
  id: number;
  productId: number;
  authorName: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt: string;
  product?: {
    name: string;
    slug: string;
    imageUrl: string;
  };
}

export interface CartItemLocal {
  productId: number;
  slug: string;
  name: string;
  imageUrl: string;
  unitPrice: number;
  originalPrice: number;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
  stock: number;
  categoryName: string;
}

export interface UserDTO {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
  createdAt: string;
}

export interface AddressDTO {
  id: number;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type OrderStatusType =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderItemDTO {
  id: number;
  productId: number | null;
  productName: string;
  productImage: string;
  unitPrice: number;
  quantity: number;
  selectedSize: string | null;
  selectedColor: string | null;
}

export interface OrderDTO {
  id: number;
  orderNumber: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: "COD";
  status: OrderStatusType;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  notes: string | null;
  createdAt: string;
  items: OrderItemDTO[];
}
