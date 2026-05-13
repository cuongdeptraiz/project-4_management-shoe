import { AdminSidebar } from './AdminSidebar';
import HeaderAdmin from './HeaderAdmin';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
            <HeaderAdmin />
            <div className="flex">
                <AdminSidebar />
                <main className="flex-1 ml-64 p-8 min-h-[calc(100vh-4rem)]">{children}</main>
            </div>
        </div>
    );
}
