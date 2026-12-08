import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function PasswordInput({ id, value, onChange, placeholder, autoComplete }) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative mt-1.5">
            <input
                id={id}
                type={visible ? 'text' : 'password'}
                required
                autoComplete={autoComplete}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="min-h-11 w-full rounded-xl border border-slate-300 pr-12 pl-3.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
            />
            <button
                type="button"
                onClick={() => setVisible((prev) => !prev)}
                aria-label={visible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                title={visible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                className="absolute inset-y-0 right-0 inline-flex min-w-11 items-center justify-center rounded-r-xl text-slate-500 transition-colors hover:text-slate-800 focus:outline-none"
            >
                {visible ? (
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.58 10.58a2 2 0 102.83 2.83" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.88 5.09A10.94 10.94 0 0112 4.91c5.05 0 9.27 3.11 10.5 7.09a11.77 11.77 0 01-4.29 5.38M6.61 6.61A11.75 11.75 0 001.5 12c1.23 3.98 5.45 7.09 10.5 7.09 1.61 0 3.14-.32 4.53-.9" />
                    </svg>
                ) : (
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12s3.75-7.09 9.75-7.09S21.75 12 21.75 12s-3.75 7.09-9.75 7.09S2.25 12 2.25 12z" />
                        <circle cx="12" cy="12" r="2.75" />
                    </svg>
                )}
            </button>
        </div>
    );
}

export default function AuthPage({ defaultMode = 'login' }) {
    const { user, isAuthenticated, login, register, logout } = useAuth();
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
            const fallbackPath = loggedInUser?.role === 'admin' ? '/admin' : '/kebiasaan-sehat';
            const targetPath = location.state?.from || fallbackPath;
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

    if (isAuthenticated && user) {
        return (
            <section className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-xs sm:p-8">
                <span className="inline-flex rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-700">
                    Akun Aktif • {user.role === 'admin' ? 'Administrator' : 'Mahasiswa'}
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
                    Halo, {user.name}
                </h1>
                <p className="mt-1.5 text-sm text-slate-600">{user.email}</p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    {user.role === 'admin' ? (
                        <Link
                            to="/admin"
                            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            Buka Panel Admin
                        </Link>
                    ) : (
                        <Link
                            to="/kebiasaan-sehat"
                            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            Lihat Tren Mingguan Saya
                        </Link>
                    )}
                    <button
                        type="button"
                        onClick={logout}
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                    >
                        Keluar Akun
                    </button>
                </div>
            </section>
        );
    }

    return (
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-12">
            {/* Left Info Card */}
            <section className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#0d224f] via-[#123783] to-[#1d5bd6] p-6 text-white shadow-lg sm:p-8 lg:col-span-5">
                <div>
                    <span className="inline-flex rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold tracking-wider text-blue-900 uppercase">
                        Satu Akun • Web &amp; Mobile
                    </span>
                    <h1 className="mt-4 text-2xl leading-tight font-extrabold text-white">
                        Masuk atau Daftar Akun SehatYuk
                    </h1>
                    <p className="mt-2.5 text-sm leading-relaxed text-blue-100">
                        Akun yang sama digunakan di Website dan Aplikasi Mobile Flutter agar data
                        kebiasaan sehat, anggaran harian, dan grafik tren mingguan selalu sinkron.
                    </p>

                    <ul className="mt-6 space-y-3 text-sm text-blue-50">
                        <li className="flex items-start gap-2.5">
                            <span className="mt-0.5 font-bold text-amber-300">✓</span>
                            <span>Profil target air, tidur, budget default, &amp; alat masak otomatis tersimpan.</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <span className="mt-0.5 font-bold text-amber-300">✓</span>
                            <span>Data pribadi terisolasi ketat per akun dengan token Sanctum.</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <span className="mt-0.5 font-bold text-amber-300">✓</span>
                            <span>Akses khusus Panel Admin untuk pengelolaan katalog menu &amp; artikel.</span>
                        </li>
                    </ul>
                </div>

                <div className="mt-8 rounded-2xl bg-white/10 p-4 backdrop-blur-xs">
                    <p className="text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                        Privasi &amp; Keamanan Akun
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-blue-100">
                        Kata sandi dienkripsi dengan standar hashing modern dan seluruh catatan
                        harian hanya dapat diakses oleh pemilik akun.
                    </p>
                </div>
            </section>

            {/* Right Form Card */}
            <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
                <div
                    role="tablist"
                    aria-label="Pilih mode autentikasi"
                    className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === 'login'}
                        onClick={() => switchMode('login')}
                        className={[
                            'min-h-11 rounded-xl text-sm font-bold transition-colors',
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
                            'min-h-11 rounded-xl text-sm font-bold transition-colors',
                            mode === 'register'
                                ? 'bg-white text-blue-700 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900',
                        ].join(' ')}
                    >
                        Daftar Akun Baru
                    </button>
                </div>

                {successMessage && (
                    <div
                        role="status"
                        className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
                    >
                        {successMessage}
                    </div>
                )}

                {formError && (
                    <div
                        role="alert"
                        className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900"
                    >
                        {formError}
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
                            <input
                                id="login-email"
                                type="email"
                                required
                                autoComplete="email"
                                value={loginForm.email}
                                onChange={(event) =>
                                    setLoginForm((prev) => ({ ...prev, email: event.target.value }))
                                }
                                placeholder="nama@email.com"
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
                            />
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
                                    setLoginForm((prev) => ({ ...prev, password: event.target.value }))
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
                            className="mt-2 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? 'Memverifikasi...' : 'Masuk ke SehatYuk'}
                        </button>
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
                            <input
                                id="register-name"
                                type="text"
                                required
                                autoComplete="name"
                                value={registerForm.name}
                                onChange={(event) =>
                                    setRegisterForm((prev) => ({ ...prev, name: event.target.value }))
                                }
                                placeholder="Contoh: Raka Pratama"
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
                            />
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
                            <input
                                id="register-email"
                                type="email"
                                required
                                autoComplete="email"
                                value={registerForm.email}
                                onChange={(event) =>
                                    setRegisterForm((prev) => ({ ...prev, email: event.target.value }))
                                }
                                placeholder="nama@kampus.ac.id"
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
                            />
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
                            className="mt-2 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? 'Mendaftarkan Akun...' : 'Buat Akun SehatYuk'}
                        </button>
                    </form>
                )}
            </section>
        </div>
    );
}
