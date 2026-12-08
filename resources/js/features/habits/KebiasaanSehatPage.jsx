import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchArticles, fetchMyWeeklyTrend } from '../../api/client';
import ArticleDetailModal from '../../components/ArticleDetailModal';
import TrendChartCard from '../../components/TrendChartCard';
import { useAuth } from '../../context/AuthContext';

const RADAR_TONE_STYLES = {
    info: 'border-blue-200 bg-blue-50/80 text-blue-950',
    amber: 'border-amber-200 bg-amber-50/80 text-amber-950',
    neutral: 'border-slate-200 bg-white text-slate-900',
    success: 'border-emerald-200 bg-emerald-50/80 text-emerald-950',
};

function formatCurrencyId(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value ?? 0));
}

function TrendSkeleton() {
    return (
        <div className="space-y-6" aria-label="Memuat grafik tren mingguan">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                    <div
                        key={item}
                        className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                    />
                ))}
            </div>
            <div className="grid gap-5 lg:grid-cols-2">
                {[1, 2, 3, 4].map((item) => (
                    <div
                        key={item}
                        className="h-72 animate-pulse rounded-3xl border border-slate-200 bg-white p-6"
                    />
                ))}
            </div>
        </div>
    );
}

function ArticlesSkeleton() {
    return (
        <div className="grid gap-5 md:grid-cols-3" aria-label="Memuat artikel edukasi">
            {[1, 2, 3].map((item) => (
                <div
                    key={item}
                    className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                />
            ))}
        </div>
    );
}

export default function KebiasaanSehatPage() {
    const { isAuthenticated, loading: authLoading } = useAuth();
    const [activeTab, setActiveTab] = useState('tren');
    const [selectedArticle, setSelectedArticle] = useState(null);

    // Trend state
    const [trend, setTrend] = useState(null);
    const [trendStatus, setTrendStatus] = useState('loading');
    const [trendError, setTrendError] = useState('');
    const [trendReloadKey, setTrendReloadKey] = useState(0);

    // Articles state
    const [articleFilters, setArticleFilters] = useState({ search: '', kategori: '' });
    const [articlesData, setArticlesData] = useState({ categories: [], articles: [] });
    const [articleStatus, setArticleStatus] = useState('loading');
    const [articleError, setArticleError] = useState('');
    const [articleReloadKey, setArticleReloadKey] = useState(0);

    useEffect(() => {
        if (authLoading || !isAuthenticated) {
            return undefined;
        }

        const controller = new AbortController();

        fetchMyWeeklyTrend(controller.signal)
            .then((response) => {
                setTrend(response.data);
                setTrendStatus('success');
                setTrendError('');
            })
            .catch((error) => {
                if (error.name === 'AbortError') {
                    return;
                }
                setTrendError(error.message || 'Gagal memuat tren mingguan.');
                setTrendStatus('error');
            });

        return () => controller.abort();
    }, [authLoading, isAuthenticated, trendReloadKey]);

    useEffect(() => {
        const controller = new AbortController();

        fetchArticles(articleFilters, controller.signal)
            .then((response) => {
                setArticlesData(response.data || { categories: [], articles: [] });
                setArticleStatus('success');
                setArticleError('');
            })
            .catch((error) => {
                if (error.name === 'AbortError') {
                    return;
                }
                setArticleError(error.message || 'Gagal memuat daftar artikel.');
                setArticleStatus('error');
            });

        return () => controller.abort();
    }, [articleFilters, articleReloadKey]);

    const chartConfigs = useMemo(() => {
        if (!trend || !Array.isArray(trend.days)) {
            return null;
        }

        const labels = trend.days.map((day) => day.label);
        const targetAir = trend.targets?.target_air_ml ?? 2000;
        const targetTidur = trend.targets?.target_tidur_jam ?? 7.5;

        const baseOptions = (unitLabel) => ({
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { boxWidth: 12, font: { size: 11 } },
                },
                tooltip: {
                    backgroundColor: '#0d224f',
                    padding: 10,
                    cornerRadius: 10,
                    callbacks: {
                        label(context) {
                            const val = context.parsed.y ?? 0;
                            if (unitLabel === 'Rp') {
                                return `${context.dataset.label}: ${formatCurrencyId(val)}`;
                            }
                            return `${context.dataset.label}: ${val} ${unitLabel}`;
                        },
                    },
                },
            },
            scales: {
                x: { grid: { display: false }, ticks: { font: { size: 11 } } },
                y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 11 } } },
            },
        });

        return {
            water: {
                type: 'bar',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Konsumsi Air',
                            data: trend.days.map((day) => day.air_ml),
                            backgroundColor: '#2563eb',
                            borderRadius: 8,
                        },
                        {
                            type: 'line',
                            label: 'Target Harian',
                            data: labels.map(() => targetAir),
                            borderColor: '#d97706',
                            borderDash: [6, 4],
                            borderWidth: 2,
                            pointRadius: 0,
                        },
                    ],
                },
                options: baseOptions('ml'),
            },
            sleep: {
                type: 'line',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Durasi Tidur',
                            data: trend.days.map((day) => day.durasi_tidur),
                            borderColor: '#0d224f',
                            backgroundColor: 'rgba(29, 91, 214, 0.12)',
                            fill: true,
                            tension: 0.3,
                            pointRadius: 4,
                            pointBackgroundColor: '#1d5bd6',
                        },
                        {
                            label: 'Target Tidur',
                            data: labels.map(() => targetTidur),
                            borderColor: '#d97706',
                            borderDash: [6, 4],
                            borderWidth: 2,
                            pointRadius: 0,
                        },
                    ],
                },
                options: baseOptions('jam'),
            },
            activity: {
                type: 'bar',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Olahraga / Gerak',
                            data: trend.days.map((day) => day.aktivitas_menit),
                            backgroundColor: '#0ea5e9',
                            borderRadius: 8,
                        },
                    ],
                },
                options: baseOptions('menit'),
            },
            spending: {
                type: 'bar',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Budget Awal',
                            data: trend.days.map((day) => day.budget_awal),
                            backgroundColor: '#cbd5e1',
                            borderRadius: 6,
                        },
                        {
                            label: 'Pengeluaran Aktual',
                            data: trend.days.map((day) => day.total_pengeluaran),
                            backgroundColor: '#1d5bd6',
                            borderRadius: 6,
                        },
                    ],
                },
                options: baseOptions('Rp'),
            },
        };
    }, [trend]);

    const handleArticleFilterChange = (field, value) => {
        setArticleStatus('loading');
        setArticleFilters((prev) => ({ ...prev, [field]: value }));
    };

    return (
        <div className="space-y-6 sm:space-y-7">
            {/* Page Header + Tabs */}
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        Kebiasaan Sehat &amp; Tren Mingguan
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
                        Pantau ritme minum air, tidur, aktivitas fisik, pengeluaran makan 7 hari
                        terakhir, dan baca panduan bersumber resmi.
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Bagian kebiasaan sehat"
                    className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-2xs"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'tren'}
                        onClick={() => setActiveTab('tren')}
                        className={[
                            'min-h-10 rounded-xl px-4 text-sm font-semibold transition-colors',
                            activeTab === 'tren'
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'text-slate-600 hover:text-slate-900',
                        ].join(' ')}
                    >
                        Grafik Tren Mingguan
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'artikel'}
                        onClick={() => setActiveTab('artikel')}
                        className={[
                            'min-h-10 rounded-xl px-4 text-sm font-semibold transition-colors',
                            activeTab === 'artikel'
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'text-slate-600 hover:text-slate-900',
                        ].join(' ')}
                    >
                        Artikel Edukasi ({articlesData.articles.length})
                    </button>
                </div>
            </div>

            {/* TAB 1: GRAFIK TREN MINGGUAN (FR-09) & RADAR (FR-08) */}
            {activeTab === 'tren' && (
                <div className="space-y-6">
                    {!authLoading && !isAuthenticated ? (
                        <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs sm:p-10">
                            <span className="inline-flex rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold tracking-wider text-blue-700 uppercase">
                                Khusus Pengguna Terdaftar
                            </span>
                            <h2 className="mt-3 text-xl font-extrabold text-slate-900">
                                Masuk untuk Melihat Grafik Tren Mingguan Pribadi
                            </h2>
                            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                                Grafik konsumsi air, durasi tidur, aktivitas fisik, dan pengeluaran
                                makan 7 hari terakhir tersimpan aman per akun agar privasi catatanmu
                                tetap terjaga.
                            </p>
                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                <Link
                                    to="/masuk"
                                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                                >
                                    Masuk ke Akun
                                </Link>
                                <Link
                                    to="/daftar"
                                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                                >
                                    Daftar Akun Baru
                                </Link>
                            </div>
                        </section>
                    ) : (
                        <>
                            {(authLoading || trendStatus === 'loading') && <TrendSkeleton />}

                            {!authLoading && trendStatus === 'error' && (
                                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
                                    <p className="font-bold">Grafik tren mingguan gagal dimuat.</p>
                                    <p className="mt-1 text-rose-800">{trendError}</p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setTrendStatus('loading');
                                            setTrendReloadKey((prev) => prev + 1);
                                        }}
                                        className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800"
                                    >
                                        Muat Ulang
                                    </button>
                                </div>
                            )}

                            {!authLoading && trendStatus === 'success' && !trend && (
                                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                                    Belum ada catatan harian untuk ditampilkan pada grafik tren mingguan.
                                </div>
                            )}

                            {!authLoading && trendStatus === 'success' && trend && (
                                <>

                            {/* 4 KPI Summary Cards */}
                            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">
                                        Rata-Rata Air Minum
                                    </p>
                                    <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
                                        {trend.summary.avg_air_ml} ml
                                    </p>
                                    <p className="mt-1 text-xs text-blue-700">
                                        Target pribadi: {trend.targets.target_air_ml} ml/hari
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">
                                        Rata-Rata Durasi Tidur
                                    </p>
                                    <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
                                        {trend.summary.avg_tidur_jam} jam
                                    </p>
                                    <p className="mt-1 text-xs text-blue-700">
                                        Target pribadi: {trend.targets.target_tidur_jam} jam/malam
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">
                                        Total Olahraga (7 Hari)
                                    </p>
                                    <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
                                        {trend.summary.total_aktivitas_menit} menit
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Tercatat pada {trend.summary.logged_days} hari aktif
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">
                                        Pengeluaran Makan (7 Hari)
                                    </p>
                                    <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
                                        {formatCurrencyId(trend.summary.total_pengeluaran_7_hari)}
                                    </p>
                                    <p className="mt-1 text-xs text-amber-800">
                                        Budget default: {formatCurrencyId(trend.targets.budget_harian_default)}/hari
                                    </p>
                                </div>
                            </section>

                            {/* Radar Kebiasaan Non-Diagnostik */}
                            {Array.isArray(trend.radar_cards) && trend.radar_cards.length > 0 && (
                                <section aria-labelledby="judul-radar" className="space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <h2
                                            id="judul-radar"
                                            className="text-sm font-bold tracking-wider text-slate-700 uppercase"
                                        >
                                            Radar Kebiasaan Hari Ini (Edukatif Non-Diagnostik)
                                        </h2>
                                    </div>
                                    <div className="grid gap-3 md:grid-cols-2">
                                        {trend.radar_cards.map((card) => (
                                            <div
                                                key={card.code}
                                                className={`rounded-2xl border p-4 ${
                                                    RADAR_TONE_STYLES[card.tone] || RADAR_TONE_STYLES.neutral
                                                }`}
                                            >
                                                <p className="text-sm font-bold">{card.title}</p>
                                                <p className="mt-1 text-xs leading-relaxed opacity-90">
                                                    {card.message}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* 4 Chart.js Graphs */}
                            {chartConfigs && (
                                <section aria-label="Grafik tren mingguan" className="grid gap-5 lg:grid-cols-2">
                                    <TrendChartCard
                                        title="Konsumsi Air Minum (7 Hari)"
                                        subtitle="Perbandingan asupan harian (ml) terhadap target pribadi"
                                        badge="Air Minum"
                                        config={chartConfigs.water}
                                    />
                                    <TrendChartCard
                                        title="Durasi Tidur Harian (7 Hari)"
                                        subtitle="Tren jam istirahat harian terhadap target tidur"
                                        badge="Tidur"
                                        config={chartConfigs.sleep}
                                    />
                                    <TrendChartCard
                                        title="Aktivitas Fisik / Olahraga (7 Hari)"
                                        subtitle="Akumulasi gerak ringan atau olahraga per hari (menit)"
                                        badge="Olahraga"
                                        config={chartConfigs.activity}
                                    />
                                    <TrendChartCard
                                        title="Pengeluaran Makan vs Budget Awal"
                                        subtitle="Kontrol pengeluaran aktual (termasuk Rp0 masak stok kos)"
                                        badge="Anggaran"
                                        config={chartConfigs.spending}
                                    />
                                </section>
                            )}
                                </>
                            )}
                        </>
                    )}
                </div>
            )}

            {/* TAB 2: ARTIKEL EDUKASI BERSUMBER (FR-10) */}
            {activeTab === 'artikel' && (
                <div className="space-y-6">
                    <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                        <div className="grid gap-3 sm:grid-cols-3">
                            <input
                                type="search"
                                value={articleFilters.search}
                                onChange={(event) =>
                                    handleArticleFilterChange('search', event.target.value)
                                }
                                placeholder="Cari judul artikel atau sumber..."
                                aria-label="Cari artikel"
                                className="min-h-11 rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none sm:col-span-2"
                            />
                            <select
                                value={articleFilters.kategori}
                                onChange={(event) =>
                                    handleArticleFilterChange('kategori', event.target.value)
                                }
                                aria-label="Filter kategori artikel"
                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                            >
                                <option value="">Semua Kategori</option>
                                {(articlesData.categories || []).map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </section>

                    {articleStatus === 'loading' && <ArticlesSkeleton />}

                    {articleStatus === 'error' && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
                            <p className="font-bold">Gagal memuat artikel edukasi.</p>
                            <p className="mt-1 text-rose-800">{articleError}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setArticleStatus('loading');
                                    setArticleReloadKey((prev) => prev + 1);
                                }}
                                className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800"
                            >
                                Muat Ulang
                            </button>
                        </div>
                    )}

                    {articleStatus === 'success' && articlesData.articles.length === 0 && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                            Tidak ada artikel yang cocok dengan pencarianmu.
                        </div>
                    )}

                    {articleStatus === 'success' && articlesData.articles.length > 0 && (
                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {articlesData.articles.map((article) => (
                                <article
                                    key={article.id}
                                    className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
                                >
                                    <div>
                                        <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                                            {article.kategori}
                                        </span>
                                        <h3 className="mt-3 text-base leading-snug font-bold text-slate-900">
                                            {article.judul}
                                        </h3>
                                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                                            {article.isi_konten}
                                        </p>
                                    </div>

                                    <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                                        <div>
                                            <p className="text-[11px] font-medium text-slate-500">
                                                Sumber Referensi
                                            </p>
                                            <a
                                                href={article.url_sumber}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-0.5 block truncate text-xs font-semibold text-blue-700 hover:underline"
                                            >
                                                {article.sumber}
                                            </a>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setSelectedArticle(article)}
                                            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-100 px-4 text-sm font-semibold text-slate-800 hover:bg-blue-50 hover:text-blue-700"
                                        >
                                            Baca Artikel Lengkap
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <ArticleDetailModal
                article={selectedArticle}
                onClose={() => setSelectedArticle(null)}
            />
        </div>
    );
}
