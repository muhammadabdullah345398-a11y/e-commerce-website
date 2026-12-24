import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(191),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Invalid reset token"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(60).default("Home"),
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  phone: z.string().trim().min(6, "Phone number is required").max(30),
  street: z.string().trim().min(4, "Street address is required").max(255),
  city: z.string().trim().min(2, "City is required").max(100),
  postalCode: z.string().trim().min(3, "Postal code is required").max(30),
  country: z.string().trim().min(2).max(100).default("United States"),
  isDefault: z.boolean().optional().default(false),
});

export const checkoutItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(50),
  selectedSize: z.string().max(40).optional().nullable(),
  selectedColor: z.string().max(60).optional().nullable(),
});

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email address is required").max(191),
  phone: z.string().trim().min(6, "Valid phone number is required").max(30),
  address: z.string().trim().min(5, "Shipping address is required").max(255),
  city: z.string().trim().min(2, "City is required").max(100),
  postalCode: z.string().trim().min(3, "Postal code is required").max(30),
  paymentMethod: z.enum(["COD"]).default("COD"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  items: z.array(checkoutItemSchema).min(1, "Your cart is empty"),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(180),
  slug: z.string().trim().min(2).max(200).optional(),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  originalPrice: z.coerce.number().positive("Original price must be greater than 0"),
  discountedPrice: z
    .union([z.coerce.number().positive(), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
  imageUrl: z.string().trim().min(1, "Product image is required").max(500),
  gallery: z.array(z.string().trim().max(500)).optional().default([]),
  sizes: z.array(z.string().trim().min(1)).min(1, "At least one size is required"),
  colors: z.array(z.string().trim().min(1)).min(1, "At least one color is required"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  isTrending: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  categoryId: z.coerce.number().int().positive("Category is required"),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(100),
  slug: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
});

export const reviewSchema = z.object({
  productId: z.coerce.number().int().positive(),
  authorName: z.string().trim().min(2, "Name is required").max(120),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Please share a few words about this piece").max(1500),
});

export const orderStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(191),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email address is required").max(191),
  subject: z.string().trim().min(3, "Subject is required").max(180),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});
