import { Footer } from './Footer';
import { Header } from './Header';

export function UserLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <Header />
            <main className="min-h-[calc(100vh-4rem-320px)]">{children}</main>
            <Footer />
        </>
    );
}
