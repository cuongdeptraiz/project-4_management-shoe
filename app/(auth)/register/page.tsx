'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const registerSchema = z
    .object({
        name: z.string().min(2, 'Tên phải có ít nhất 2 ký tự'),
        email: z.string().email('Email không hợp lệ'),
        password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Mật khẩu xác nhận không khớp',
        path: ['confirmPassword'],
    });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const router = useRouter();
    const { register: registerUser } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
    });

    const onSubmit = async (data: RegisterFormData) => {
        try {
            setIsLoading(true);
            await registerUser(data.email, data.password, data.name);
            toast.success('Đăng ký thành công!');
            router.push('/');
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Đăng ký thất bại');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-white px-4 py-12">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-block">
                        <h1 className="text-3xl font-black text-gray-900">SHOE STORE</h1>
                    </Link>
                </div>

                {/* Form Container */}
                <div className="space-y-6">
                    <div className="text-center space-y-2">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Trở thành thành viên
                        </h2>
                        <p className="text-sm text-gray-600">
                            Tạo tài khoản để nhận ưu đãi độc quyền và trải nghiệm mua sắm tốt nhất.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        {/* Name */}
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-sm font-medium text-gray-900">
                                Họ và tên *
                            </Label>
                            <Input
                                id="name"
                                type="text"
                                placeholder="Họ và tên"
                                className="h-12 border-gray-300 rounded focus:border-gray-900 focus:ring-gray-900"
                                {...register('name')}
                            />
                            {errors.name && (
                                <p className="text-xs text-red-600">{errors.name.message}</p>
                            )}
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-sm font-medium text-gray-900">
                                Địa chỉ email *
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="Email"
                                className="h-12 border-gray-300 rounded focus:border-gray-900 focus:ring-gray-900"
                                {...register('email')}
                            />
                            {errors.email && (
                                <p className="text-xs text-red-600">{errors.email.message}</p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-sm font-medium text-gray-900">
                                Mật khẩu *
                            </Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="Mật khẩu"
                                className="h-12 border-gray-300 rounded focus:border-gray-900 focus:ring-gray-900"
                                {...register('password')}
                            />
                            {errors.password && (
                                <p className="text-xs text-red-600">{errors.password.message}</p>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-900">
                                Xác nhận mật khẩu *
                            </Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                placeholder="Xác nhận mật khẩu"
                                className="h-12 border-gray-300 rounded focus:border-gray-900 focus:ring-gray-900"
                                {...register('confirmPassword')}
                            />
                            {errors.confirmPassword && (
                                <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>
                            )}
                        </div>

                        {/* Terms */}
                        <div className="space-y-4 pt-2">
                            <label className="flex items-start gap-3 text-sm text-gray-600">
                                <input type="checkbox" className="mt-0.5 rounded border-gray-300" required />
                                <span>
                                    Đăng ký nhận email từ Shoe Store về sản phẩm mới, ưu đãi và thông tin thành viên.
                                </span>
                            </label>
                            
                            <p className="text-xs text-gray-600">
                                Bằng cách tạo tài khoản, bạn đồng ý với{' '}
                                <Link href="#" className="underline hover:text-gray-900">
                                    Chính sách bảo mật
                                </Link>{' '}
                                và{' '}
                                <Link href="#" className="underline hover:text-gray-900">
                                    Điều khoản sử dụng
                                </Link>{' '}
                                của Shoe Store.
                            </p>
                        </div>

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            className="w-full h-12 bg-black hover:bg-gray-800 text-white rounded-full text-base font-medium"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-2">
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    Đang xử lý...
                                </div>
                            ) : (
                                'ĐĂNG KÝ'
                            )}
                        </Button>
                    </form>

                    {/* Login Link */}
                    <div className="text-center">
                        <p className="text-sm text-gray-600">
                            Đã có tài khoản?{' '}
                            <Link href="/login" className="text-gray-900 underline font-medium hover:text-gray-700">
                                Đăng nhập
                            </Link>
                        </p>
                    </div>

                    {/* Divider */}
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-white text-gray-500">hoặc đăng ký với</span>
                        </div>
                    </div>

                    {/* Social Register */}
                    <div className="space-y-3">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full h-12 border-gray-300 rounded-full text-base font-medium"
                        >
                            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                            </svg>
                            Google
                        </Button>
                        
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full h-12 border-gray-300 rounded-full text-base font-medium"
                        >
                            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                            </svg>
                            Facebook
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
