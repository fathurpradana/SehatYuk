import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchHomeSummary } from '../../api/client';
import { buildSlugLabelMap, formatRupiah } from '../../utils/format';

const FOUR_STEP_CARDS = [
    {
        badge: 'LANGKAH 1',
        title: 'Input Bahan Tersedia',
        description:
            'Pilih chip bahan baku yang sedang ada di kamar hari ini agar tidak membeli ulang bahan yang masih tersedia.',
        to: '/stok-alat',
        cta: 'Input bahan sekarang',
    },
    {
        badge: 'LANGKAH 2',
        title: 'Sesuaikan Alat Masak',
        description:
            'Cocokkan dengan alat yang dimiliki (rice cooker, teko listrik, kompor) sehingga menu realistis untuk dibuat.',
        to: '/stok-alat',
        cta: 'Pilih alat masak',
    },
    {
        badge: 'LANGKAH 3',
        title: 'Opsi Terpaksa Beli',
        description:
            'Kalau bahan atau alat belum ada, sistem mengarahkan ke pilihan beli/warteg yang hemat dan tetap sesuai sisa budget.',
        to: '/masak-vs-beli',
        cta: 'Lihat opsi hemat',
    },
    {
        badge: 'RITME SEHAT',
        title: 'Gerak, Makan & Tidur',
        description:
            'Tetap jaga olahraga ringan, jadwal makan teratur, konsumsi air minum, dan durasi tidur cukup setiap hari.',
        to: '/kebiasaan-sehat',
        cta: 'Lihat kebiasaan sehat',
    },
];

const BUDGET_STATUS_CARDS = [
    {
        label: 'Aman',
        range: '≥ Rp15.000',
        tone: 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
        badgeTone: 'bg-emerald-100 text-emerald-800',
        description:
            'Rekomendasi 3-tier tampil lengkap mulai dari Siap Masak, Beli Tambahan Ringan, hingga opsi Warteg.',
    },
    {
        label: 'Mode Tanggal Tua',
        range: 'Rp0 – Rp14.999',
        tone: 'border-amber-200 bg-amber-50/70 text-amber-950',
        badgeTone: 'bg-amber-100 text-amber-900',
        description:
            'Aktif otomatis untuk menyorot menu stok Rp0 dan pilihan warteg ramah kantong di bawah Rp15.000 secara suportif.',
    },
    {
        label: 'Melewati Anggaran',
        range: '< Rp0',
        tone: 'border-rose-200 bg-rose-50/70 text-rose-950',
        badgeTone: 'bg-rose-100 text-rose-800',
        description:
            'Menampilkan selisih secara transparan tanpa memaksa angka jadi nol serta memprioritaskan olahan stok Rp0.',
    },
];

function MenuSkeletonGrid() {
    return (
        <div className="grid gap-5 md:grid-cols-3" aria-label="Memuat katalog menu">
            {[1, 2, 3].map((item) => (
                <div
                    key={item}
                    className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                >
                    <div className="h-5 w-24 rounded-full bg-slate-200" />
                    <div className="mt-3 h-6 w-3/4 rounded bg-slate-200" />
                    <div className="mt-2 h-4 w-full rounded bg-slate-100" />
                    <div className="mt-1.5 h-4 w-5/6 rounded bg-slate-100" />
                    <div className="mt-5 flex gap-2">
                        <div className="h-6 w-20 rounded-full bg-slate-100" />
                        <div className="h-6 w-16 rounded-full bg-slate-100" />
                    </div>
                </div>
            ))}
        </div>
    );
}

function ArticleSkeletonGrid() {
    return (
        <div className="grid gap-5 md:grid-cols-3" aria-label="Memuat artikel edukasi">
            {[1, 2, 3].map((item) => (
                <div
                    key={item}
                    className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                >
                    <div className="h-5 w-28 rounded-full bg-slate-200" />
                    <div className="mt-3 h-6 w-full rounded bg-slate-200" />
                    <div className="mt-2 h-4 w-full rounded bg-slate-100" />
                    <div className="mt-1.5 h-4 w-4/5 rounded bg-slate-100" />
                    <div className="mt-5 h-4 w-2/3 rounded bg-slate-200" />
                </div>
            ))}
        </div>
    );
}

export default function HomePage() {
    const [summary, setSummary] = useState(null);
    const [status, setStatus] = useState('loading');
    const [errorMessage, setErrorMessage] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    const handleRetry = () => {
        setStatus('loading');
        setErrorMessage('');
        setReloadKey((prev) => prev + 1);
    };

    useEffect(() => {
        const controller = new AbortController();

        fetchHomeSummary(controller.signal)
            .then((response) => {
                setSummary(response.data);
                setStatus('success');
            })
            .catch((error) => {
                if (error.name === 'AbortError') {
                    return;
                }
                setErrorMessage(error.message || 'Gagal memuat data beranda.');
                setStatus('error');
            });

        return () => controller.abort();
    }, [reloadKey]);

    const slugLabelMap = useMemo(
        () => buildSlugLabelMap(summary?.master_slugs),
        [summary?.master_slugs]
    );

    const featuredMenus = summary?.featured_menus || [];
    const latestArticles = summary?.latest_articles || [];
    const stats = summary?.stats;

    return (
        <div className="space-y-8 sm:space-y-10">
            {/* Hero Banner */}
            <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0d224f] via-[#123783] to-[#1d5bd6] p-6 text-white shadow-lg sm:p-8 lg:p-10">
                <div className="grid items-center gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                        <span className="inline-flex items-center rounded-full bg-white/95 px-3.5 py-1 text-[11px] font-bold tracking-wider text-blue-900 uppercase">
                            Aturan Hemat Realistis • SehatYuk
                        </span>

                        <h1 className="mt-4 text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-3xl lg:text-[2.15rem]">
                            Cek Bahan &amp; Alat yang Ada Dulu, Baru Terpaksa Beli Jika Kurang
                        </h1>

                        <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
                            Bantu anak kos dan siapa saja menjaga makan teratur, olahraga ringan, tidur
                            cukup, dan anggaran harian—tanpa boros belanja mendadak.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <Link
                                to="/stok-alat"
                                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-400"
                            >
                                Cek Bahan &amp; Alat Sekarang
                            </Link>
                            <a
                                href="#alur-3-tier"
                                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition-colors hover:bg-blue-50"
                            >
                                Lihat Alur Masak vs Beli
                            </a>
                        </div>

                        {stats && (
                            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-4 text-xs font-medium text-blue-100">
                                <span>{stats.total_menu_aktif} menu aktif di katalog</span>
                                <span>{stats.total_menu_masak} menu masak kos</span>
                                <span>{stats.total_menu_warteg} opsi warteg hemat</span>
                                <span>{stats.total_artikel_terbit} artikel bersumber</span>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-5">
                        <div className="rounded-2xl bg-white p-5 text-slate-900 shadow-md sm:p-6">
                            <p className="text-[11px] font-bold tracking-wider text-amber-700 uppercase">
                                Urutan Keputusan Harian (3-Tier)
                            </p>

                            <ol className="mt-4 space-y-3.5">
                                <li className="rounded-xl bg-slate-50 p-3">
                                    <p className="text-sm font-bold text-slate-900">
                                        1. Tier 1 — Siap Masak dari Stok
                                    </p>
                                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                                        Alat dan bahan 100% tersedia di kos. Bisa Rp0 langsung masak.
                                    </p>
                                </li>
                                <li className="rounded-xl bg-blue-50/70 p-3">
                                    <p className="text-sm font-bold text-blue-800">
                                        2. Tier 2 — Beli Tambahan Ringan
                                    </p>
                                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                                        Alat cocok &amp; bahan ≥ 50% ada; sistem beri tahu bahan kurangnya saja.
                                    </p>
                                </li>
                                <li className="rounded-xl bg-slate-50 p-3">
                                    <p className="text-sm font-bold text-slate-900">
                                        3. Tier 3 — Terpaksa Beli / Warteg
                                    </p>
                                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                                        Opsi terakhir saat bahan/alat kosong, tetap disesuaikan sisa budget.
                                    </p>
                                </li>
                            </ol>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4 Feature Cards Row */}
            <section id="alur-3-tier" aria-labelledby="judul-alur" className="scroll-mt-24">
                <div className="sr-only">
                    <h2 id="judul-alur">Alur 4 Langkah SehatYuk</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {FOUR_STEP_CARDS.map((card) => (
                        <article
                            key={card.title}
                            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
                        >
                            <div>
                                <span className="inline-flex rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                                    {card.badge}
                                </span>
                                <h3 className="mt-3 text-base font-bold text-slate-900">
                                    {card.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    {card.description}
                                </p>
                            </div>
                            <Link
                                to={card.to}
                                className="mt-5 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800"
                            >
                                {card.cta}
                                <span aria-hidden="true">&rarr;</span>
                            </Link>
                        </article>
                    ))}
                </div>
            </section>

            {/* Highlight Banner with Left Gold Accent */}
            <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
                <span
                    className="absolute inset-y-0 left-0 w-1.5 bg-amber-500"
                    aria-hidden="true"
                />
                <div className="flex flex-col items-start justify-between gap-5 pl-2 lg:flex-row lg:items-center">
                    <div className="max-w-3xl">
                        <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                            Kenapa Harus Cek Bahan &amp; Alat Dulu?
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Banyak pengeluaran bocor karena langsung membeli makanan atau belanja bahan
                            baru padahal bahan dasar sudah ada atau menu sebenarnya bisa dibuat dengan
                            alat yang tersedia. Terpaksa beli jadi jalur terakhir yang tetap terkontrol.
                        </p>
                    </div>
                    <Link
                        to="/stok-alat"
                        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#0d224f] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15357a]"
                    >
                        Buka Halaman Cek Bahan &amp; Alat
                    </Link>
                </div>
            </section>

            {/* Live Preview Katalog Menu (3-Tier dari Database) */}
            <section aria-labelledby="judul-preview-menu" className="space-y-5">
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <span className="text-xs font-bold tracking-wider text-blue-700 uppercase">
                            Katalog Menu Live
                        </span>
                        <h2 id="judul-preview-menu" className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                            Contoh Pilihan Masak Kos hingga Warteg Hemat
                        </h2>
                        <p className="mt-1 text-sm text-slate-600">
                            Setiap menu terikat pada master slug alat masak &amp; bahan baku agar sinkron
                            dengan rekomendasi 3-tier di aplikasi Mobile.
                        </p>
                    </div>
                    <Link
                        to="/katalog"
                        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
                    >
                        Lihat Semua Katalog
                        <span aria-hidden="true">&rarr;</span>
                    </Link>
                </div>

                {status === 'loading' && <MenuSkeletonGrid />}

                {status === 'error' && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
                        <p className="font-semibold">Gagal memuat preview katalog menu.</p>
                        <p className="mt-1 text-rose-800">{errorMessage}</p>
                        <button
                            type="button"
                            onClick={handleRetry}
                            className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800"
                        >
                            Muat Ulang
                        </button>
                    </div>
                )}

                {status === 'success' && featuredMenus.length === 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
                        Belum ada menu aktif di katalog saat ini.
                    </div>
                )}

                {status === 'success' && featuredMenus.length > 0 && (
                    <div className="grid gap-5 md:grid-cols-3">
                        {featuredMenus.map((menu) => (
                            <article
                                key={menu.id}
                                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className={
                                                menu.kategori === 'masak'
                                                    ? 'rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700'
                                                    : 'rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800'
                                            }
                                        >
                                            {menu.kategori === 'masak' ? 'Masak di Kos' : 'Terpaksa Beli / Warteg'}
                                        </span>
                                        {menu.tag && (
                                            <span className="text-xs font-medium text-slate-500">
                                                {menu.tag}
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="mt-3 text-base font-bold text-slate-900">
                                        {menu.nama_menu}
                                    </h3>
                                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                        {menu.deskripsi}
                                    </p>

                                    <div className="mt-4 flex flex-wrap gap-1.5">
                                        {(menu.alat_masak || []).map((slug) => (
                                            <span
                                                key={slug}
                                                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                                            >
                                                {slugLabelMap[slug] || slug}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                                    <div>
                                        <span className="block text-[11px] font-medium text-slate-500">
                                            Estimasi Biaya
                                        </span>
                                        <span className="text-sm font-bold text-slate-900">
                                            {formatRupiah(menu.estimasi_harga)}
                                        </span>
                                    </div>
                                    <Link
                                        to={`/katalog?menu=${menu.id}`}
                                        className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                                    >
                                        Detail &rarr;
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {/* 3 Status Anggaran & Tren Mingguan */}
            <section
                aria-labelledby="judul-status-budget"
                className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8"
            >
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <span className="text-xs font-bold tracking-wider text-amber-700 uppercase">
                            Kontrol Anggaran Fleksibel
                        </span>
                        <h2 id="judul-status-budget" className="mt-1 text-xl font-bold text-slate-900">
                            3 Status Budget Harian &amp; Mode Tanggal Tua
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm text-slate-600">
                            Anggaran awal harian bebas disesuaikan kapan saja mengikuti jadwal kiriman.
                            Setiap catatan makanan langsung menghitung ulang sisa anggaran Anda.
                        </p>
                    </div>
                    <Link
                        to="/tren"
                        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-4 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                    >
                        Pantau Grafik Tren Mingguan
                    </Link>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                    {BUDGET_STATUS_CARDS.map((item) => (
                        <div key={item.label} className={`rounded-2xl border p-4 ${item.tone}`}>
                            <div className="flex items-center justify-between gap-2">
                                <h3 className="text-sm font-bold">{item.label}</h3>
                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${item.badgeTone}`}>
                                    {item.range}
                                </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed opacity-90">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Live Preview Artikel Edukasi Bersumber */}
            <section aria-labelledby="judul-preview-artikel" className="space-y-5">
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <span className="text-xs font-bold tracking-wider text-blue-700 uppercase">
                            Edukasi Non-Diagnostik
                        </span>
                        <h2 id="judul-preview-artikel" className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                            Artikel Kebiasaan Sehat &amp; Hemat Bersumber Jelas
                        </h2>
                        <p className="mt-1 text-sm text-slate-600">
                            Seluruh artikel disusun secara suportif dan mencantumkan sumber referensi resmi.
                        </p>
                    </div>
                    <Link
                        to="/artikel"
                        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
                    >
                        Baca Semua Artikel
                        <span aria-hidden="true">&rarr;</span>
                    </Link>
                </div>

                {status === 'loading' && <ArticleSkeletonGrid />}

                {status === 'error' && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
                        <p className="font-semibold">Artikel belum dapat dimuat.</p>
                        <button
                            type="button"
                            onClick={handleRetry}
                            className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800"
                        >
                            Coba Lagi
                        </button>
                    </div>
                )}

                {status === 'success' && latestArticles.length === 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
                        Belum ada artikel yang diterbitkan saat ini.
                    </div>
                )}

                {status === 'success' && latestArticles.length > 0 && (
                    <div className="grid gap-5 md:grid-cols-3">
                        {latestArticles.map((article) => (
                            <article
                                key={article.id}
                                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
                            >
                                <div>
                                    <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                                        {article.kategori}
                                    </span>
                                    <h3 className="mt-3 text-base leading-snug font-bold text-slate-900">
                                        {article.judul}
                                    </h3>
                                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                                        {article.isi_konten}
                                    </p>
                                </div>

                                <div className="mt-5 border-t border-slate-100 pt-4">
                                    <p className="text-[11px] font-medium text-slate-500">Sumber Referensi</p>
                                    <a
                                        href={article.url_sumber}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-0.5 block truncate text-xs font-semibold text-blue-700 hover:underline"
                                    >
                                        {article.sumber}
                                    </a>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
