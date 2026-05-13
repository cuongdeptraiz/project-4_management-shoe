'use client';

import Link from 'next/link';
import { Waves, Mail, Phone, MapPin, Facebook, Instagram, Youtube, Send } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-blue-950 text-blue-100 border-t border-blue-900">
            <div className="container px-4 pt-16 pb-8 mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
                    {/* Brand & Newsletter - 4 columns */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="flex items-center space-x-2 group cursor-default">
                            <div className="bg-blue-600 p-1.5 rounded-lg transition-transform group-hover:rotate-12">
                                <Waves className="h-6 w-6 text-white" />
                            </div>
                            <span className="font-extrabold text-xl tracking-tight text-white uppercase">
                                Ocean Shoes
                            </span>
                        </div>
                        <p className="text-sm text-blue-200/70 leading-relaxed max-w-xs">
                            Sải bước cùng đại dương. Chúng tôi mang đến những đôi giày chất lượng cao với công nghệ êm
                            ái hàng đầu thế giới.
                        </p>

                        <div className="space-y-3 pt-2">
                            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
                                Đăng ký nhận tin
                            </h4>
                            <div className="flex gap-2 max-w-sm">
                                <Input
                                    placeholder="Email của bạn..."
                                    className="bg-blue-900/50 border-blue-800 focus-visible:ring-blue-500 text-blue-100 placeholder:text-blue-400/50 rounded-xl"
                                />
                                <Button size="icon" className="bg-blue-600 hover:bg-blue-500 rounded-xl flex-shrink-0">
                                    <Send className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Quick Links - 2 columns */}
                    <div className="lg:col-span-2 space-y-5">
                        <h3 className="font-bold text-white text-base uppercase tracking-widest">Khám phá</h3>
                        <ul className="space-y-3 text-sm">
                            {['Sản phẩm', 'Bộ sưu tập', 'Khuyến mãi', 'Giới thiệu'].map((item) => (
                                <li key={item}>
                                    <Link
                                        href="#"
                                        className="text-blue-200/60 hover:text-cyan-400 transition-colors flex items-center group"
                                    >
                                        <span className="h-0.5 w-0 bg-cyan-400 group-hover:w-3 transition-all mr-0 group-hover:mr-2 rounded-full" />
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Policies - 3 columns */}
                    <div className="lg:col-span-3 space-y-5">
                        <h3 className="font-bold text-white text-base uppercase tracking-widest">Dịch vụ khách hàng</h3>
                        <ul className="space-y-3 text-sm">
                            {[
                                { label: 'Chính sách vận chuyển', href: '/policies/shipping' },
                                { label: 'Chính sách đổi trả', href: '/policies/return' },
                                { label: 'Chính sách bảo mật', href: '/policies/privacy' },
                                { label: 'Điều khoản sử dụng', href: '/policies/terms' },
                            ].map((policy) => (
                                <li key={policy.label}>
                                    <Link
                                        href={policy.href}
                                        className="text-blue-200/60 hover:text-cyan-400 transition-colors"
                                    >
                                        {policy.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact - 3 columns */}
                    <div className="lg:col-span-3 space-y-5">
                        <h3 className="font-bold text-white text-base uppercase tracking-widest">Liên hệ</h3>
                        <ul className="space-y-4 text-sm">
                            <li className="flex items-start space-x-3 group">
                                <div className="bg-blue-900 p-2 rounded-lg group-hover:bg-blue-800 transition-colors">
                                    <MapPin className="h-4 w-4 text-cyan-400" />
                                </div>
                                <span className="text-blue-200/70 leading-tight">
                                    123 Đường Sóng Biển, Quận Hải Đảo, TP. Ocean City
                                </span>
                            </li>
                            <li className="flex items-center space-x-3 group">
                                <div className="bg-blue-900 p-2 rounded-lg group-hover:bg-blue-800 transition-colors">
                                    <Phone className="h-4 w-4 text-cyan-400" />
                                </div>
                                <a
                                    href="tel:0123456789"
                                    className="text-blue-200/70 hover:text-white transition-colors"
                                >
                                    0123 456 789
                                </a>
                            </li>
                            <li className="flex items-center space-x-3 group">
                                <div className="bg-blue-900 p-2 rounded-lg group-hover:bg-blue-800 transition-colors">
                                    <Mail className="h-4 w-4 text-cyan-400" />
                                </div>
                                <a
                                    href="mailto:support@oceanshoes.com"
                                    className="text-blue-200/70 hover:text-white transition-colors"
                                >
                                    support@oceanshoes.com
                                </a>
                            </li>
                        </ul>

                        {/* Social Icons */}
                        <div className="flex space-x-3 pt-2">
                            {[Facebook, Instagram, Youtube].map((Icon, idx) => (
                                <Button
                                    key={idx}
                                    variant="ghost"
                                    size="icon"
                                    className="rounded-full bg-blue-900 hover:bg-blue-600 text-blue-200 hover:text-white transition-all border border-blue-800/50"
                                >
                                    <Icon className="h-4 w-4" />
                                </Button>
                            ))}
                        </div>
                    </div>
                </div>

                <Separator className="my-10 bg-blue-900" />

                <div className="flex flex-col md:flex-row justify-between items-center text-xs font-medium text-blue-400/60 tracking-wider uppercase">
                    <p>&copy; {currentYear} Ocean Shoes. Crafted with Passion for the Sea.</p>
                    <div className="flex space-x-6 mt-4 md:mt-0">
                        <Link href="/policies/terms" className="hover:text-cyan-400 transition-colors">
                            Điều khoản
                        </Link>
                        <Link href="/policies/privacy" className="hover:text-cyan-400 transition-colors">
                            Bảo mật
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
