import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BASE_NAV_ITEMS = [
    { to: '/', label: 'Dashboard', end: true },
    { to: '/padang-ai', label: 'Padang & AI', end: false },
    { to: '/proporsi-target', label: 'Proporsi & Target', end: false },
    { to: '/menu-diet', label: 'Menu Diet & Gula', end: false },
    { to: '/tren-edukasi', label: 'Tren & Edukasi', end: false },
];

export default function TopNavbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const navItems = BASE_NAV_ITEMS;

    const handleLogout = async () => {
        await logout();
        setMenuOpen(false);
        navigate('/masuk', { replace: true });
    };

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                <Link to="/" className="flex items-center gap-3 focus:outline-none">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0d224f] to-[#1d5bd6] text-sm font-extrabold tracking-tight text-white shadow-sm">
                        SY
                    </span>
                    <div className="leading-tight">
                        <span className="block text-base font-extrabold tracking-tight text-slate-900">
                            SehatYuk <span className="text-blue-700">Padang</span>
                        </span>
                        <span className="block text-xs font-medium text-slate-500">
                            Proporsi Ideal • Gula Terkontrol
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
                                    'relative rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors',
                                    isActive
                                        ? 'bg-blue-50 text-blue-700 after:absolute after:inset-x-3 after:-bottom-3 after:h-0.5 after:rounded-full after:bg-blue-700'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                                ].join(' ')
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="hidden items-center gap-2.5 md:flex">
                    {isAuthenticated && user && (
                        <>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 px-3 py-1.5 text-xs font-semibold text-blue-900">
                                <span className="h-2 w-2 rounded-full bg-blue-600" aria-hidden="true" />
                                {user.name}
                            </span>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                            >
                                Keluar
                            </button>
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
                    {isAuthenticated && user && (
                        <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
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
                        </div>
                    )}
                </div>
            )}
        </header>
    );
}
