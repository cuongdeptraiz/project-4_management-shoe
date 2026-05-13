import { z } from "zod";

// ============ AUTH SCHEMAS ============
export const registerSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  name: z.string().min(2, "Tên phải có ít nhất 2 ký tự"),
});

export const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(1, "Mật khẩu không được để trống"),
});

// ============ CATEGORY SCHEMAS ============
export const createCategorySchema = z.object({
  name: z.string().min(2, "Tên danh mục phải có ít nhất 2 ký tự"),
  slug: z.string().min(2, "Slug phải có ít nhất 2 ký tự"),
  description: z.string().optional(),
});

export const updateCategorySchema = z.object({
  name: z.string().min(2).optional(),
  slug: z.string().min(2).optional(),
  description: z.string().optional(),
});

// ============ PRODUCT SCHEMAS ============
export const createProductSchema = z.object({
  name: z.string().min(2, "Tên sản phẩm phải có ít nhất 2 ký tự"),
  description: z.string().optional(),
  images: z.array(z.string()).min(1, "Cần ít nhất 1 hình ảnh"),
  categoryId: z.string().uuid("Category ID không hợp lệ"),
});

export const updateProductSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  images: z.array(z.string()).min(1).optional(),
  categoryId: z.string().uuid().optional(),
});

// ============ VARIANT SCHEMAS ============
export const createVariantSchema = z.object({
  productId: z.string().uuid("Product ID không hợp lệ"),
  size: z.string().min(1, "Size không được để trống"),
  color: z.string().min(1, "Màu sắc không được để trống"),
  price: z.number().positive("Giá phải lớn hơn 0"),
  stock: z.number().int().min(0, "Số lượng tồn kho không được âm"),
});

export const updateVariantSchema = z.object({
  size: z.string().min(1).optional(),
  color: z.string().min(1).optional(),
  price: z.number().positive().optional(),
  stock: z.number().int().min(0).optional(),
});

// ============ CART SCHEMAS ============
export const addToCartSchema = z.object({
  variantId: z.string().uuid("Variant ID không hợp lệ"),
  quantity: z.number().int().positive("Số lượng phải lớn hơn 0"),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive("Số lượng phải lớn hơn 0"),
});

// ============ ORDER SCHEMAS ============
export const createOrderSchema = z.object({
  address: z.string().min(10, "Địa chỉ phải có ít nhất 10 ký tự"),
  paymentMethod: z.enum(["COD", "VNPAY"]).default("COD"),
  note: z.string().optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURNED"]),
});

export const updatePaymentStatusSchema = z.object({
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]),
});

// ============ MESSAGE SCHEMAS ============
export const sendMessageSchema = z.object({
  receiverId: z.string().uuid("Receiver ID không hợp lệ"),
  content: z.string().min(1, "Nội dung tin nhắn không được để trống"),
});

// ============ TYPE EXPORTS ============
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateVariantInput = z.infer<typeof createVariantSchema>;
export type UpdateVariantInput = z.infer<typeof updateVariantSchema>;
export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type UpdatePaymentStatusInput = z.infer<typeof updatePaymentStatusSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
