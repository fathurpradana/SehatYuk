import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function PasswordInput({ id, value, onChange, placeholder, autoComplete }) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative mt-1.5">
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
            >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <rect x="4" y="11" width="16" height="9" rx="2.5" />
                    <path strokeLinecap="round" d="M8 11V7.5a4 4 0 018 0V11" />
                </svg>
            </span>
            <input
                id={id}
                type={visible ? 'text' : 'password'}
                required
                autoComplete={autoComplete}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 pr-12 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10 focus:outline-none"
            />
            <button
                type="button"
                onClick={() => setVisible((prev) => !prev)}
                aria-label={visible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                title={visible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                className="absolute inset-y-0 right-0 inline-flex min-w-11 items-center justify-center rounded-r-xl text-slate-400 transition-colors hover:text-slate-700 focus:outline-none"
            >
                {visible ? (
                    <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.58 10.58a2 2 0 102.83 2.83" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.88 5.09A10.94 10.94 0 0112 4.91c5.05 0 9.27 3.11 10.5 7.09a11.77 11.77 0 01-4.29 5.38M6.61 6.61A11.75 11.75 0 001.5 12c1.23 3.98 5.45 7.09 10.5 7.09 1.61 0 3.14-.32 4.53-.9" />
                    </svg>
                ) : (
                    <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12s3.75-7.09 9.75-7.09S21.75 12 21.75 12s-3.75 7.09-9.75 7.09S2.25 12 2.25 12z" />
                        <circle cx="12" cy="12" r="2.75" />
                    </svg>
                )}
            </button>
        </div>
    );
}

const TIER_HIGHLIGHTS = [
    {
        step: '01',
        title: 'Hitung Proporsi TB & BB Ideal',
        detail: 'Dapatkan skor IMT, rentang BB ideal, target kalori, dan batas gula harian.',
    },
    {
        step: '02',
        title: 'Rekomendasi Menu Diet & Gizi',
        detail: 'Prioritaskan menu rendah gula yang bisa dibuat sendiri sesuai alat & budget.',
    },
    {
        step: '03',
        title: 'Pantau Sendok Teh Gula & Tren',
        detail: 'Lacak gula tersembunyi, kalori, air putih, olahraga, dan tidur setiap hari.',
    },
];

export default function AuthPage({ defaultMode = 'login' }) {
    const { user, isAuthenticated, loading, login, register } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [mode, setMode] = useState(defaultMode);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});

    const [loginForm, setLoginForm] = useState({
        email: '',
        password: '',
    });

    const [registerForm, setRegisterForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const switchMode = (nextMode) => {
        setMode(nextMode);
        setFormError('');
        setSuccessMessage('');
        setFieldErrors({});
    };

    const handleLoginSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setFormError('');
        setSuccessMessage('');
        setFieldErrors({});

        try {
            const loggedInUser = await login(loginForm);
            const fallbackPath = loggedInUser?.role === 'admin' ? '/admin' : '/';
            const requestedPath = location.state?.from;
            const targetPath =
                requestedPath && requestedPath !== '/masuk' && requestedPath !== '/daftar'
                    ? requestedPath
                    : fallbackPath;
            navigate(targetPath, { replace: true });
        } catch (error) {
            setFormError(error.message || 'Gagal masuk ke akun.');
            setFieldErrors(error.errors || {});
        } finally {
            setSubmitting(false);
        }
    };

    const handleRegisterSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setFormError('');
        setSuccessMessage('');
        setFieldErrors({});

        try {
            await register(registerForm);
            const registeredEmail = registerForm.email;
            setRegisterForm({
                name: '',
                email: '',
                password: '',
                password_confirmation: '',
            });
            setLoginForm({
                email: registeredEmail,
                password: '',
            });
            setMode('login');
            setSuccessMessage(
                'Akun berhasil didaftarkan! Silakan masuk menggunakan email dan kata sandi Anda.'
            );
        } catch (error) {
            setFormError(error.message || 'Registrasi akun gagal.');
            setFieldErrors(error.errors || {});
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
                <div className="flex flex-col items-center gap-3 text-center">
                    <span className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-blue-700 text-base font-extrabold text-white shadow-sm">
                        SY
                    </span>
                    <p className="text-sm font-semibold text-slate-600">
                        Memuat halaman masuk...
                    </p>
                </div>
            </div>
        );
    }

    if (isAuthenticated && user) {
        return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
    }

    return (
        <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-slate-50 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            {/* Subtle Architectural Background Accent */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-32 left-0 h-96 w-96 rounded-full bg-amber-100/50 blur-3xl"
            />

            <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center">
                {/* Unified Split Auth Card */}
                <div className="grid w-full overflow-hidden rounded-[28px] border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-12">
                    {/* Left Brand Showcase Panel */}
                    <section className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0a1c44] via-[#123378] to-[#1d5bd6] p-7 text-white sm:p-9 lg:col-span-5">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-14 -bottom-14 h-56 w-56 rounded-full border border-white/10 bg-white/5"
                        />

                        <div>
                            {/* Brand Lockup */}
                            <div className="flex items-center gap-3">
                                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-sm font-extrabold tracking-tight text-[#0d224f] shadow-md">
                                    SY
                                </span>
                                <div className="leading-tight">
                                    <span className="block text-lg font-extrabold tracking-tight text-white">
                                        SehatYuk
                                    </span>
                                    <span className="block text-xs font-medium text-blue-200">
                                        Proporsi Ideal, Gula Terkontrol
                                    </span>
                                </div>
                            </div>

                            <h1 className="mt-8 text-2xl leading-snug font-extrabold tracking-tight text-white sm:text-[1.7rem]">
                                Diet Sehat Terukur, Gula Harian Terkontrol.
                            </h1>
                            <p className="mt-2.5 text-sm leading-relaxed text-blue-100/90">
                                Hitung proporsi tubuh ideal dari TB &amp; BB Anda, temukan menu diet
                                bergizi sesuai alat dapur &amp; budget, dan pantau asupan gula dalam
                                satu akun Web &amp; Mobile.
                            </p>

                            {/* 3-Tier Snapshot */}
                            <div className="mt-7 space-y-2.5">
                                {TIER_HIGHLIGHTS.map((item) => (
                                    <div
                                        key={item.step}
                                        className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/8 px-3.5 py-3 backdrop-blur-xs"
                                    >
                                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-400/20 text-[11px] font-extrabold text-amber-300">
                                            {item.step}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-white">
                                                {item.title}
                                            </p>
                                            <p className="mt-0.5 text-[11px] leading-relaxed text-blue-100/85">
                                                {item.detail}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Bottom Security Note */}
                        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/15 pt-4 text-[11px] font-medium text-blue-200">
                            <span>• Token Sanctum Aman</span>
                            <span>• Privasi Per Akun</span>
                            <span>• Non-Diagnostik</span>
                        </div>
                    </section>

                    {/* Right Form Panel */}
                    <section className="flex flex-col justify-center p-6 sm:p-9 lg:col-span-7 lg:p-11">
                        <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                                Portal Akun SehatYuk
                            </span>
                            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                                {mode === 'login'
                                    ? 'Selamat Datang Kembali'
                                    : 'Buat Akun Baru'}
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                {mode === 'login'
                                    ? 'Masuk dengan email dan kata sandi akun SehatYuk Anda.'
                                    : 'Daftarkan akun sekali untuk akses Web dan Aplikasi Mobile.'}
                            </p>
                        </div>

                        {/* Segmented Mode Switch */}
                        <div
                            role="tablist"
                            aria-label="Pilih mode autentikasi"
                            className="mt-6 grid grid-cols-2 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={mode === 'login'}
                                onClick={() => switchMode('login')}
                                className={[
                                    'min-h-10 rounded-xl text-sm font-bold transition-all',
                                    mode === 'login'
                                        ? 'bg-white text-blue-700 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900',
                                ].join(' ')}
                            >
                                Masuk
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={mode === 'register'}
                                onClick={() => switchMode('register')}
                                className={[
                                    'min-h-10 rounded-xl text-sm font-bold transition-all',
                                    mode === 'register'
                                        ? 'bg-white text-blue-700 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900',
                                ].join(' ')}
                            >
                                Daftar Akun
                            </button>
                        </div>

                        {successMessage && (
                            <div
                                role="status"
                                className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
                            >
                                <span className="mt-0.5 font-bold text-emerald-600">✓</span>
                                <span>{successMessage}</span>
                            </div>
                        )}

                        {formError && (
                            <div
                                role="alert"
                                className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900"
                            >
                                <span className="mt-0.5 font-bold text-rose-600">!</span>
                                <span>{formError}</span>
                            </div>
                        )}

                        {mode === 'login' ? (
                            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4" noValidate>
                                <div>
                                    <label
                                        htmlFor="login-email"
                                        className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                                    >
                                        Alamat Email
                                    </label>
                                    <div className="relative mt-1.5">
                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
                                        >
                                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 7l8.5 6 8.5-6" />
                                            </svg>
                                        </span>
                                        <input
                                            id="login-email"
                                            type="email"
                                            required
                                            autoComplete="email"
                                            value={loginForm.email}
                                            onChange={(event) =>
                                                setLoginForm((prev) => ({
                                                    ...prev,
                                                    email: event.target.value,
                                                }))
                                            }
                                            placeholder="nama@email.com"
                                            className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10 focus:outline-none"
                                        />
                                    </div>
                                    {fieldErrors.email && (
                                        <p className="mt-1 text-xs font-medium text-rose-700">
                                            {fieldErrors.email[0]}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="login-password"
                                        className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                                    >
                                        Kata Sandi
                                    </label>
                                    <PasswordInput
                                        id="login-password"
                                        autoComplete="current-password"
                                        value={loginForm.password}
                                        onChange={(event) =>
                                            setLoginForm((prev) => ({
                                                ...prev,
                                                password: event.target.value,
                                            }))
                                        }
                                        placeholder="Masukkan kata sandi"
                                    />
                                    {fieldErrors.password && (
                                        <p className="mt-1 text-xs font-medium text-rose-700">
                                            {fieldErrors.password[0]}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="mt-2 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting ? 'Memverifikasi...' : 'Masuk ke SehatYuk'}
                                </button>

                                <p className="pt-2 text-center text-xs text-slate-500">
                                    Belum punya akun?{' '}
                                    <button
                                        type="button"
                                        onClick={() => switchMode('register')}
                                        className="font-bold text-blue-700 hover:underline"
                                    >
                                        Daftar di sini
                                    </button>
                                </p>
                            </form>
                        ) : (
                            <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4" noValidate>
                                <div>
                                    <label
                                        htmlFor="register-name"
                                        className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                                    >
                                        Nama Lengkap
                                    </label>
                                    <div className="relative mt-1.5">
                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
                                        >
                                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                                <circle cx="12" cy="8" r="4" />
                                                <path strokeLinecap="round" d="M4.5 20a7.5 7.5 0 0115 0" />
                                            </svg>
                                        </span>
                                        <input
                                            id="register-name"
                                            type="text"
                                            required
                                            autoComplete="name"
                                            value={registerForm.name}
                                            onChange={(event) =>
                                                setRegisterForm((prev) => ({
                                                    ...prev,
                                                    name: event.target.value,
                                                }))
                                            }
                                            placeholder="Contoh: Raka Pratama"
                                            className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10 focus:outline-none"
                                        />
                                    </div>
                                    {fieldErrors.name && (
                                        <p className="mt-1 text-xs font-medium text-rose-700">
                                            {fieldErrors.name[0]}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="register-email"
                                        className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                                    >
                                        Alamat Email
                                    </label>
                                    <div className="relative mt-1.5">
                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
                                        >
                                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 7l8.5 6 8.5-6" />
                                            </svg>
                                        </span>
                                        <input
                                            id="register-email"
                                            type="email"
                                            required
                                            autoComplete="email"
                                            value={registerForm.email}
                                            onChange={(event) =>
                                                setRegisterForm((prev) => ({
                                                    ...prev,
                                                    email: event.target.value,
                                                }))
                                            }
                                            placeholder="nama@kampus.ac.id"
                                            className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10 focus:outline-none"
                                        />
                                    </div>
                                    {fieldErrors.email && (
                                        <p className="mt-1 text-xs font-medium text-rose-700">
                                            {fieldErrors.email[0]}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="register-password"
                                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                                        >
                                            Kata Sandi
                                        </label>
                                        <PasswordInput
                                            id="register-password"
                                            autoComplete="new-password"
                                            value={registerForm.password}
                                            onChange={(event) =>
                                                setRegisterForm((prev) => ({
                                                    ...prev,
                                                    password: event.target.value,
                                                }))
                                            }
                                            placeholder="Minimal 8 karakter"
                                        />
                                        {fieldErrors.password && (
                                            <p className="mt-1 text-xs font-medium text-rose-700">
                                                {fieldErrors.password[0]}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="register-password-confirm"
                                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                                        >
                                            Konfirmasi Sandi
                                        </label>
                                        <PasswordInput
                                            id="register-password-confirm"
                                            autoComplete="new-password"
                                            value={registerForm.password_confirmation}
                                            onChange={(event) =>
                                                setRegisterForm((prev) => ({
                                                    ...prev,
                                                    password_confirmation: event.target.value,
                                                }))
                                            }
                                            placeholder="Ulangi kata sandi"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="mt-2 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting ? 'Mendaftarkan Akun...' : 'Buat Akun SehatYuk'}
                                </button>

                                <p className="pt-2 text-center text-xs text-slate-500">
                                    Sudah punya akun?{' '}
                                    <button
                                        type="button"
                                        onClick={() => switchMode('login')}
                                        className="font-bold text-blue-700 hover:underline"
                                    >
                                        Masuk di sini
                                    </button>
                                </p>
                            </form>
                        )}
                    </section>
                </div>
            </div>

            <p className="relative z-10 mt-6 text-center text-xs text-slate-500">
                &copy; 2026 SehatYuk — Pendamping Kebiasaan Sehat &amp; Anggaran Makan (Edukasi Non-Diagnostik).
            </p>
        </div>
    );
}
