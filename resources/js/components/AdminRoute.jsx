import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute({ children }) {
    const { isAuthenticated, isAdmin, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="mx-auto max-w-2xl animate-pulse rounded-3xl border border-slate-200 bg-white p-8">
                <div className="h-6 w-48 rounded bg-slate-200" />
                <div className="mt-3 h-4 w-72 rounded bg-slate-100" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/masuk" replace state={{ from: location.pathname }} />;
    }

    if (!isAdmin) {
        return (
            <section className="mx-auto max-w-xl rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xs">
                <span className="inline-flex rounded-full bg-rose-50 px-3.5 py-1 text-xs font-bold tracking-wider text-rose-700 uppercase">
                    403 • Akses Ditolak
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
                    Khusus Administrator SehatYuk
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Akun Anda terdaftar sebagai pengguna biasa sehingga tidak memiliki izin untuk
                    mengakses panel manajemen menu dan artikel.
                </p>
                <div className="mt-6 flex justify-center">
                    <Link
                        to="/"
                        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0d224f] px-5 text-sm font-semibold text-white hover:bg-[#15357a]"
                    >
                        &larr; Kembali ke Beranda
                    </Link>
                </div>
            </section>
        );
    }

    return children;
}
