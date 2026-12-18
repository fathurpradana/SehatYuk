import { Outlet, useLocation } from 'react-router-dom';
import TopNavbar from '../components/TopNavbar';
import Footer from '../components/Footer';

export default function PublicLayout() {
    const location = useLocation();

    return (
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
            <TopNavbar />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div key={location.pathname} className="animate-page-enter">
                    <Outlet />
                </div>
            </main>
            <Footer />
        </div>
    );
}
