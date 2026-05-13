import z from "zod";

export const productFormSchema = z.object({
    name: z.string().min(1, 'Tên sản phẩm là bắt buộc'),
    description: z.string().optional(),
    categoryId: z.string().min(1, 'Danh mục là bắt buộc'),
    images: z.array(z.string()).min(1, 'Phải có ít nhất 1 hình ảnh'),
});

export const variantFormSchema = z.object({
    size: z.string().min(1, 'Size là bắt buộc'),
    color: z.string().min(1, 'Màu sắc là bắt buộc'),
    price: z.coerce.number().positive('Giá phải lớn hơn 0'),
    stock: z.coerce.number().int().min(0, 'Số lượng không được âm'),
});

export const categoryFormSchema = z.object({
    name: z.string().min(2, 'Tên danh mục phải có ít nhất 2 ký tự'),
    slug: z
        .string()
        .min(2, 'Slug phải có ít nhất 2 ký tự')
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug chỉ chứa chữ thường, số và dấu gạch ngang'),
    description: z.string().optional(),
});



export const addressSchema = z.object({
    fullName: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
    phone: z.string().min(10, 'Số điện thoại không hợp lệ'),
    address: z.string().min(10, 'Địa chỉ phải có ít nhất 10 ký tự'),
    city: z.string().min(2, 'Vui lòng nhập tỉnh/thành phố'),
    district: z.string().min(2, 'Vui lòng nhập quận/huyện'),
});
