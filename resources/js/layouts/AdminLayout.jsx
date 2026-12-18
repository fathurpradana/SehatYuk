import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/masuk', { replace: true });
    };

    return (
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
            <header className="sticky top-0 z-40 border-b border-slate-200 bg-[#0d224f] text-white shadow-sm">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-extrabold tracking-tight text-[#0d224f] shadow-xs">
                            SY
                        </span>
                        <div className="leading-tight">
                            <div className="flex items-center gap-2">
                                <span className="text-base font-extrabold tracking-tight text-white">
                                    SehatYuk
                                </span>
                                <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber-300 uppercase">
                                    Admin Console
                                </span>
                            </div>
                            <span className="block text-xs text-blue-200">
                                Manajemen Katalog Gizi &amp; Artikel Resmi
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {user && (
                            <div className="hidden text-right sm:block">
                                <p className="text-xs font-bold text-white">{user.name}</p>
                                <p className="text-[11px] text-blue-200">{user.email}</p>
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-bold text-white transition-colors hover:bg-white/20"
                        >
                            Keluar
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div key={location.pathname} className="animate-page-enter">
                    <Outlet />
                </div>
            </main>

            <footer className="mt-12 border-t border-slate-200 bg-white py-5">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
                    <p>&copy; 2026 SehatYuk Admin Console.</p>
                    <p>Hak akses terbatas pada katalog menu gizi &amp; artikel edukasi (privasi catatan pengguna terlindungi).</p>
                </div>
            </footer>
        </div>
    );
}
