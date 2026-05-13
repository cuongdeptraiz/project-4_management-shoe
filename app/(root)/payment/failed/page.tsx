'use client';

import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { UserLayout } from '@/components/layouts/users/UserLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { XCircle, AlertCircle, RefreshCw, Home, PhoneCall, HelpCircle } from 'lucide-react';
import { cn } from '@/utils/utils';

function PaymentFailedPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const orderId = searchParams.get('orderId');
    const responseCode = searchParams.get('responseCode');
    const reason = searchParams.get('reason');

    const getErrorMessage = () => {
        if (reason === 'invalid_signature') return 'Xác thực thanh toán không an toàn. Vui lòng thử lại.';
        if (reason === 'order_not_found') return 'Hệ thống không tìm thấy đơn hàng của bạn.';
        if (reason === 'server_error') return 'Máy chủ thanh toán đang bảo trì. Vui lòng đợi trong giây lát.';
        if (responseCode) return `Giao dịch không thành công (Mã lỗi: ${responseCode})`;
        return 'Đã có lỗi xảy ra trong quá trình xử lý giao dịch.';
    };

    return (
        <UserLayout>
            <div className="min-h-[80vh] bg-slate-50/50 flex items-center justify-center py-12 px-4 mx-auto">
                <div className="max-w-md w-full">
                    <Card className="border-none shadow-2xl shadow-blue-900/5 rounded-[2.5rem] overflow-hidden bg-white">
                        <CardHeader className="text-center pt-10 pb-6">
                            <div className="flex justify-center mb-6 relative">
                                {/* Hiệu ứng vòng tròn lan tỏa */}
                                <div className="absolute inset-0 bg-red-100 animate-ping rounded-full scale-150 opacity-20" />
                                <div className="relative bg-red-50 p-5 rounded-full border-4 border-white shadow-sm">
                                    <XCircle className="h-12 w-12 text-red-500" />
                                </div>
                            </div>
                            <CardTitle className="text-3xl font-black text-slate-900 tracking-tight">Thanh toán lỗi</CardTitle>
                            <p className="text-slate-500 mt-2 px-6 leading-relaxed italic text-sm">
                                {getErrorMessage()}
                            </p>
                        </CardHeader>

                        <CardContent className="space-y-6 px-8 pb-10">
                            {orderId && (
                                <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-white p-2 rounded-lg shadow-sm">
                                            <AlertCircle className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Mã đơn hàng</span>
                                    </div>
                                    <span className="font-mono font-bold text-blue-900 text-sm">#{orderId.slice(0, 12).toUpperCase()}</span>
                                </div>
                            )}

                            <div className="text-center space-y-3">
                                <p className="text-sm text-slate-600">
                                    Đừng lo lắng! Khoản thanh toán của bạn chưa bị trừ (hoặc sẽ được hoàn lại). Bạn có thể thử lại ngay bây giờ.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 pt-2">
                                <Button 
                                    className="w-full h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-lg font-bold shadow-lg shadow-blue-200 transition-all active:scale-[0.98] flex gap-2"
                                    onClick={() => orderId ? router.push(`/checkout?orderId=${orderId}`) : router.push('/checkout')}
                                >
                                    <RefreshCw className="h-5 w-5" />
                                    Thử thanh toán lại
                                </Button>
                                
                                <div className="grid grid-cols-2 gap-3">
                                    <Button 
                                        variant="outline" 
                                        className="h-12 rounded-2xl border-slate-200 text-slate-600 hover:bg-slate-50 gap-2"
                                        onClick={() => router.push('/')}
                                    >
                                        <Home className="h-4 w-4" />
                                        Trang chủ
                                    </Button>
                                    <Button 
                                        variant="outline" 
                                        className="h-12 rounded-2xl border-slate-200 text-slate-600 hover:bg-slate-50 gap-2"
                                        onClick={() => router.push('/profile/orders')}
                                    >
                                        <HelpCircle className="h-4 w-4" />
                                        Hỗ trợ
                                    </Button>
                                </div>
                            </div>

                            {/* Hotline Support */}
                            <div className="pt-6 border-t border-slate-100 flex flex-col items-center gap-2">
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Cần trợ giúp nhanh?</p>
                                <div className="flex items-center gap-2 text-blue-600 font-bold">
                                    <PhoneCall className="h-4 w-4" />
                                    <a href="tel:19001234" className="hover:underline">1900 1234 (Miễn phí)</a>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </UserLayout>
    );
}

export default function PaymentFailedPage() {
    return (
        <Suspense fallback={<UserLayout><div className="min-h-[80vh]" /></UserLayout>}>
            <PaymentFailedPageContent />
        </Suspense>
    );
}