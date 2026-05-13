'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { X, Upload, Loader2, Image as ImageIcon, Plus, Edit, Trash2, Package } from 'lucide-react';
import { toast } from 'sonner';

import { useCreateVariant, useUpdateVariant, useDeleteVariant } from '@/hooks';
import Image from 'next/image';
import { ProductFormValues, VariantFormInput, VariantFormValues } from '@/types/types.validate';
import { Category, Product, ProductVariant } from '@/types';
import { productFormSchema, variantFormSchema } from '@/types/schema';
import { apiClient } from '@/services';

interface ProductFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: ProductFormValues) => Promise<void>;
    product?: Product;
    categories: Category[];
}

export default function ProductForm({ open, onClose, onSubmit, product, categories }: ProductFormProps) {
    const [isVariantFormOpen, setIsVariantFormOpen] = useState(false);
    const [editingVariant, setEditingVariant] = useState<ProductVariant | undefined>();
    const [deleteVariantConfirm, setDeleteVariantConfirm] = useState(false);
    const [deletingVariantId, setDeletingVariantId] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [images, setImages] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const createVariant = useCreateVariant();
    const updateVariant = useUpdateVariant();
    const deleteVariantMutation = useDeleteVariant();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        setValue,
        watch,
        reset,
    } = useForm<ProductFormValues>({
        resolver: zodResolver(productFormSchema),
        defaultValues: {
            name: '',
            description: '',
            categoryId: '',
            images: [],
        },
    });

    const {
        register: registerVariant,
        handleSubmit: handleSubmitVariant,
        formState: { errors: variantErrors },
        setValue: setVariantValue,
        reset: resetVariant,
    } = useForm<VariantFormInput, unknown, VariantFormValues>({
        resolver: zodResolver(variantFormSchema),
        defaultValues: {
            size: '',
            color: '',
            price: 0,
            stock: 0,
        },
    });

    const categoryId = watch('categoryId');

    // Reset form khi product thay đổi hoặc dialog đóng/mở
    useEffect(() => {
        if (open) {
            if (product) {
                // Edit mode: load dữ liệu sản phẩm
                reset({
                    name: product.name,
                    description: product.description || '',
                    categoryId: product.categoryId,
                    images: product.images,
                });
                setImages(product.images);
            } else {
                // Create mode: reset form
                reset({
                    name: '',
                    description: '',
                    categoryId: '',
                    images: [],
                });
                setImages([]);
            }
        }
    }, [open, product, reset]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        try {
            const formData = new FormData();
            Array.from(files).forEach((file) => {
                formData.append('files', file);
            });

            const result = await apiClient.upload<{ success: boolean; data: { files: string[]; count: number } }>(
                '/upload',
                formData,
            );

            if (result.success && result.data.files) {
                const newImages = [...images, ...result.data.files];
                setImages(newImages);
                setValue('images', newImages);
                toast.success(`Đã upload ${result.data.count} hình ảnh`);
            }
        } catch (error) {
            console.error('Upload error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Không thể upload hình ảnh';
            toast.error(errorMessage);
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const removeImage = (index: number) => {
        const newImages = images.filter((_, i) => i !== index);
        setImages(newImages);
        setValue('images', newImages);
    };

    const handleFormSubmit = async (data: ProductFormValues) => {
        try {
            await onSubmit({ ...data, images });
            onClose();
        } catch (error) {
            console.error('Form submit error:', error);
        }
    };

    // Variant handlers
    const openVariantForm = (variant?: ProductVariant) => {
        if (variant) {
            setEditingVariant(variant);
            resetVariant({
                size: variant.size,
                color: variant.color,
                price: variant.price,
                stock: variant.stock,
            });
        } else {
            setEditingVariant(undefined);
            resetVariant({
                size: '',
                color: '',
                price: 0,
                stock: 0,
            });
        }
        setIsVariantFormOpen(true);
    };

    const closeVariantForm = () => {
        setIsVariantFormOpen(false);
        setEditingVariant(undefined);
        resetVariant();
    };

    const handleVariantSubmit = async (data: VariantFormValues) => {
        if (!product?.id) {
            toast.error('Vui lòng lưu sản phẩm trước khi thêm biến thể');
            return;
        }

        try {
            if (editingVariant) {
                await updateVariant.mutateAsync({ id: editingVariant.id, data });
            } else {
                await createVariant.mutateAsync({ ...data, productId: product.id });
            }
            closeVariantForm();
        } catch (error) {
            console.error('Variant submit error:', error);
        }
    };

    const handleDeleteVariant = async () => {
        if (!deletingVariantId) return;
        try {
            await deleteVariantMutation.mutateAsync(deletingVariantId);
            setDeleteVariantConfirm(false);
            setDeletingVariantId(null);
        } catch (error) {
            console.error('Delete variant error:', error);
        }
    };

    const openDeleteVariantConfirm = (variantId: string) => {
        setDeletingVariantId(variantId);
        setDeleteVariantConfirm(true);
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    };

    return (
        <>
            <Dialog open={open} onOpenChange={onClose}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto sm:max-w-1/2">
                    <DialogHeader>
                        <DialogTitle>{product ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
                        {/* Name */}
                        <div className="space-y-2">
                            <Label htmlFor="name">
                                Tên sản phẩm <span className="text-destructive">*</span>
                            </Label>
                            <Input id="name" {...register('name')} placeholder="VD: Nike Air Jordan 1" />
                            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <Label htmlFor="description">Mô tả</Label>
                            <Textarea
                                id="description"
                                {...register('description')}
                                placeholder="Mô tả chi tiết về sản phẩm..."
                                rows={4}
                            />
                            {errors.description && (
                                <p className="text-sm text-destructive">{errors.description.message}</p>
                            )}
                        </div>

                        {/* Category */}
                        <div className="space-y-2">
                            <Label htmlFor="categoryId">
                                Danh mục <span className="text-destructive">*</span>
                            </Label>
                            <Select value={categoryId} onValueChange={(value) => setValue('categoryId', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Chọn danh mục" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((category) => (
                                        <SelectItem key={category.id} value={category.id}>
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.categoryId && (
                                <p className="text-sm text-destructive">{errors.categoryId.message}</p>
                            )}
                        </div>

                        {/* Images */}
                        <div className="space-y-2">
                            <Label>
                                Hình ảnh <span className="text-destructive">*</span>
                            </Label>
                            <div className="flex flex-col gap-3">
                                {/* Upload button */}
                                <div className="flex items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={uploading}
                                    >
                                        {uploading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Đang upload...
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="mr-2 h-4 w-4" />
                                                Chọn hình ảnh
                                            </>
                                        )}
                                    </Button>
                                    <span className="text-sm text-muted-foreground">
                                        Có thể chọn nhiều ảnh (JPEG, PNG, WebP, tối đa 5MB/ảnh)
                                    </span>
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png,image/webp"
                                    multiple
                                    onChange={handleFileChange}
                                    className="hidden"
                                />

                                {/* Preview images */}
                                {images.length > 0 ? (
                                    <div className="grid grid-cols-4 gap-3">
                                        {images.map((image, index) => (
                                            <div key={index} className="relative aspect-square group">
                                                <Image
                                                    src={image}
                                                    alt={`Product ${index + 1}`}
                                                    fill
                                                    className="object-cover rounded-lg border"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeImage(index)}
                                                    className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                                        <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                                        <p className="text-sm text-muted-foreground">Chưa có hình ảnh nào</p>
                                    </div>
                                )}
                            </div>
                            {errors.images && <p className="text-sm text-destructive">{errors.images.message}</p>}
                        </div>

                        {/* Variants Section - Only show in edit mode */}
                        {product && (
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle className="text-lg">Biến thể sản phẩm</CardTitle>
                                    <Button type="button" size="sm" onClick={() => openVariantForm()}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Thêm biến thể
                                    </Button>
                                </CardHeader>
                                <CardContent>
                                    {!product.variants || product.variants.length === 0 ? (
                                        <div className="text-center py-8 border-2 border-dashed rounded-lg">
                                            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                                            <p className="text-sm text-muted-foreground mb-4">Chưa có biến thể nào</p>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => openVariantForm()}
                                            >
                                                <Plus className="mr-2 h-4 w-4" />
                                                Thêm biến thể đầu tiên
                                            </Button>
                                        </div>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Size</TableHead>
                                                    <TableHead>Màu sắc</TableHead>
                                                    <TableHead className="text-right">Giá</TableHead>
                                                    <TableHead className="text-right">Tồn kho</TableHead>
                                                    <TableHead className="text-right">Thao tác</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {product.variants.map((variant) => (
                                                    <TableRow key={variant.id}>
                                                        <TableCell className="font-medium">{variant.size}</TableCell>
                                                        <TableCell>
                                                            <Badge variant="outline">{variant.color}</Badge>
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            {formatPrice(variant.price)}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <Badge
                                                                variant={variant.stock > 0 ? 'default' : 'destructive'}
                                                            >
                                                                {variant.stock}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex justify-end gap-1">
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    onClick={() => openVariantForm(variant)}
                                                                >
                                                                    <Edit className="h-4 w-4" />
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    onClick={() => openDeleteVariantConfirm(variant.id)}
                                                                >
                                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                                Hủy
                            </Button>
                            <Button type="submit" disabled={isSubmitting || uploading}>
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Đang lưu...
                                    </>
                                ) : product ? (
                                    'Cập nhật'
                                ) : (
                                    'Thêm mới'
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Variant Form Dialog */}
            <Dialog open={isVariantFormOpen} onOpenChange={closeVariantForm}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>{editingVariant ? 'Chỉnh sửa biến thể' : 'Thêm biến thể mới'}</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmitVariant(handleVariantSubmit)} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="size">
                                Size <span className="text-destructive">*</span>
                            </Label>
                            <Input id="size" {...registerVariant('size')} placeholder="VD: 42" />
                            {variantErrors.size && (
                                <p className="text-sm text-destructive">{variantErrors.size.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="color">
                                Màu sắc <span className="text-destructive">*</span>
                            </Label>
                            <Input id="color" {...registerVariant('color')} placeholder="VD: Đen" />
                            {variantErrors.color && (
                                <p className="text-sm text-destructive">{variantErrors.color.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="price">
                                Giá <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="price"
                                type="number"
                                step="1000"
                                {...registerVariant('price')}
                                placeholder="VD: 2500000"
                            />
                            {variantErrors.price && (
                                <p className="text-sm text-destructive">{variantErrors.price.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="stock">
                                Số lượng tồn kho <span className="text-destructive">*</span>
                            </Label>
                            <Input id="stock" type="number" {...registerVariant('stock')} placeholder="VD: 50" />
                            {variantErrors.stock && (
                                <p className="text-sm text-destructive">{variantErrors.stock.message}</p>
                            )}
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={closeVariantForm}>
                                Hủy
                            </Button>
                            <Button type="submit" disabled={createVariant.isPending || updateVariant.isPending}>
                                {createVariant.isPending || updateVariant.isPending ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Đang lưu...
                                    </>
                                ) : editingVariant ? (
                                    'Cập nhật'
                                ) : (
                                    'Thêm mới'
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Variant Confirmation */}
            <AlertDialog open={deleteVariantConfirm} onOpenChange={setDeleteVariantConfirm}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa biến thể</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn xóa biến thể này? Hành động này không thể hoàn tác.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteVariant}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Xóa
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
