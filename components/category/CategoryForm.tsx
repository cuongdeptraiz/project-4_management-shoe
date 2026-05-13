'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { CategoryFormValues } from '@/types/types.validate';
import { Category } from '@/types';
import { categoryFormSchema } from '@/types/schema';

interface CategoryFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: CategoryFormValues) => Promise<void>;
    category?: Category;
}

export default function CategoryForm({ open, onClose, onSubmit, category }: CategoryFormProps) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        setValue,
        watch,
        reset,
    } = useForm<CategoryFormValues>({
        resolver: zodResolver(categoryFormSchema),
        defaultValues: {
            name: '',
            slug: '',
            description: '',
        },
    });

    const name = watch('name');

    // Auto generate slug from name
    useEffect(() => {
        if (!category && name) {
            const autoSlug = name
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[đĐ]/g, 'd')
                .replace(/[^a-z0-9\s-]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
                .trim();
            setValue('slug', autoSlug);
        }
    }, [name, category, setValue]);

    // Reset form when dialog opens/closes
    useEffect(() => {
        if (open) {
            if (category) {
                reset({
                    name: category.name,
                    slug: category.slug,
                    description: category.description || '',
                });
            } else {
                reset({
                    name: '',
                    slug: '',
                    description: '',
                });
            }
        }
    }, [open, category, reset]);

    const handleFormSubmit = async (data: CategoryFormValues) => {
        try {
            await onSubmit(data);
            onClose();
        } catch (error) {
            console.error('Form submit error:', error);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>{category ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                    {/* Name */}
                    <div className="space-y-2">
                        <Label htmlFor="name">
                            Tên danh mục <span className="text-destructive">*</span>
                        </Label>
                        <Input id="name" {...register('name')} placeholder="VD: Basketball Shoes" />
                        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                    </div>

                    {/* Slug */}
                    <div className="space-y-2">
                        <Label htmlFor="slug">
                            Slug <span className="text-destructive">*</span>
                        </Label>
                        <Input id="slug" {...register('slug')} placeholder="VD: basketball-shoes" />
                        {errors.slug && <p className="text-sm text-destructive">{errors.slug.message}</p>}
                        <p className="text-xs text-muted-foreground">
                            Slug sẽ tự động tạo từ tên. Chỉ dùng chữ thường, số và dấu gạch ngang.
                        </p>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <Label htmlFor="description">Mô tả</Label>
                        <Textarea
                            id="description"
                            {...register('description')}
                            placeholder="Mô tả về danh mục..."
                            rows={3}
                        />
                        {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                            Hủy
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Đang lưu dữ liệu...
                                </>
                            ) : category ? (
                                'Cập nhật danh mục'
                            ) : (
                                'Thêm mới danh mục'
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
