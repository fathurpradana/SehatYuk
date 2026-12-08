import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BASE_NAV_ITEMS = [
    { to: '/', label: 'Beranda', end: true },
    { to: '/stok-alat', label: 'Stok & Alat', end: false },
    { to: '/masak-vs-beli', label: 'Masak vs Beli', end: false },
    { to: '/kebiasaan-sehat', label: 'Kebiasaan Sehat', end: false },
];

export default function TopNavbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    const navItems = isAdmin
        ? [...BASE_NAV_ITEMS, { to: '/admin', label: 'Panel Admin', end: false }]
        : BASE_NAV_ITEMS;

    const handleLogout = async () => {
        await logout();
        setMenuOpen(false);
        navigate('/');
    };

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                <Link to="/" className="flex items-center gap-3 focus:outline-none">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-sm font-extrabold tracking-tight text-white shadow-sm">
                        SY
                    </span>
                    <div className="leading-tight">
                        <span className="block text-base font-bold tracking-tight text-slate-900">
                            SehatYuk
                        </span>
                        <span className="block text-xs font-medium text-slate-500">
                            Stok &amp; Alat Dulu • Baru Beli
                        </span>
                    </div>
                </Link>

                <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) =>
                                [
                                    'relative rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors',
                                    isActive
                                        ? 'bg-blue-50 text-blue-700 after:absolute after:inset-x-2 after:-bottom-3 after:h-0.5 after:rounded-full after:bg-blue-700'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                                ].join(' ')
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="hidden items-center gap-3 md:flex">
                    {isAuthenticated && user ? (
                        <>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800">
                                {user.name}
                                {isAdmin && (
                                    <span className="rounded bg-blue-700 px-1.5 py-0.5 text-[10px] font-bold text-white uppercase">
                                        Admin
                                    </span>
                                )}
                            </span>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                            >
                                Keluar
                            </button>
                        </>
                    ) : (
                        <>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800">
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                                Hemat &amp; Sehat Anak Kos
                            </span>
                            <Link
                                to="/masuk"
                                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                            >
                                Mulai
                            </Link>
                        </>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-expanded={menuOpen}
                    aria-label="Buka menu navigasi"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden"
                >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        {menuOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>
            </div>

            {menuOpen && (
                <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
                    <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.end}
                                onClick={() => setMenuOpen(false)}
                                className={({ isActive }) =>
                                    [
                                        'flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold',
                                        isActive
                                            ? 'bg-blue-50 text-blue-700'
                                            : 'text-slate-700 hover:bg-slate-100',
                                    ].join(' ')
                                }
                            >
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>
                    <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
                        {isAuthenticated && user ? (
                            <>
                                <span className="text-xs font-semibold text-slate-600">
                                    Masuk sebagai {user.name} ({user.role})
                                </span>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                                >
                                    Keluar
                                </button>
                            </>
                        ) : (
                            <Link
                                to="/masuk"
                                onClick={() => setMenuOpen(false)}
                                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Masuk / Daftar
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
