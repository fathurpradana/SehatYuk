import { useEffect, useMemo, useState } from 'react';
import { fetchArticles, fetchMyWeeklyTrend } from '../../api/client';
import ArticleDetailModal from '../../components/ArticleDetailModal';
import TrendChartCard from '../../components/TrendChartCard';

const RADAR_TONE_STYLES = {
    rose: 'border-rose-200 bg-rose-50/85 text-rose-950',
    info: 'border-blue-200 bg-blue-50/80 text-blue-950',
    amber: 'border-amber-200 bg-amber-50/80 text-amber-950',
    neutral: 'border-slate-200 bg-white text-slate-900',
    success: 'border-emerald-200 bg-emerald-50/80 text-emerald-950',
};

export default function TrenEdukasiPage() {
    const [activeTab, setActiveTab] = useState('tren');
    const [selectedArticle, setSelectedArticle] = useState(null);

    const [trend, setTrend] = useState(null);
    const [trendStatus, setTrendStatus] = useState('loading');
    const [trendError, setTrendError] = useState('');
    const [trendReloadKey, setTrendReloadKey] = useState(0);

    const [articleFilters, setArticleFilters] = useState({ search: '', kategori: '' });
    const [articlesData, setArticlesData] = useState({ categories: [], articles: [] });
    const [articleStatus, setArticleStatus] = useState('loading');

    useEffect(() => {
        const controller = new AbortController();

        fetchMyWeeklyTrend(controller.signal)
            .then((res) => {
                setTrend(res.data);
                setTrendStatus('success');
            })
            .catch((error) => {
                if (error.name !== 'AbortError') {
                    setTrendError(error.message || 'Gagal memuat grafik tren mingguan.');
                    setTrendStatus('error');
                }
            });

        return () => controller.abort();
    }, [trendReloadKey]);

    useEffect(() => {
        const controller = new AbortController();

        fetchArticles(articleFilters, controller.signal)
            .then((res) => {
                setArticlesData(res.data || { categories: [], articles: [] });
                setArticleStatus('success');
            })
            .catch((error) => {
                if (error.name !== 'AbortError') {
                    setArticleStatus('error');
                }
            });

        return () => controller.abort();
    }, [articleFilters]);

    const chartConfigs = useMemo(() => {
        if (!trend || !Array.isArray(trend.days)) {
            return null;
        }

        const labels = trend.days.map((d) => d.label);
        const batasGula = trend.targets?.batas_gula_gram ?? 36;
        const targetKalori = trend.targets?.target_kalori ?? 1900;
        const targetBerat = trend.targets?.target_berat_kg ?? 60;

        const baseOptions = (unit) => ({
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } },
                tooltip: {
                    backgroundColor: '#0d224f',
                    padding: 10,
                    cornerRadius: 10,
                    callbacks: {
                        label(ctx) {
                            const val = ctx.parsed.y ?? 0;
                            if (unit === 'g') {
                                return `${ctx.dataset.label}: ${val} g (~${(val / 4).toFixed(1)} sdt)`;
                            }
                            return `${ctx.dataset.label}: ${val} ${unit}`;
                        },
                    },
                },
            },
            scales: {
                x: { grid: { display: false }, ticks: { font: { size: 11 } } },
                y: { beginAtZero: unit !== 'kg', grid: { color: '#f1f5f9' }, ticks: { font: { size: 11 } } },
            },
        });

        return {
            sugar: {
                type: 'bar',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Asupan Gula',
                            data: trend.days.map((d) => d.gula_gram),
                            backgroundColor: trend.days.map((d) =>
                                d.gula_gram > batasGula ? '#e11d48' : '#f59e0b'
                            ),
                            borderRadius: 8,
                        },
                        {
                            type: 'line',
                            label: 'Batas Gula Harian',
                            data: labels.map(() => batasGula),
                            borderColor: '#0d224f',
                            borderDash: [6, 4],
                            borderWidth: 2,
                            pointRadius: 0,
                        },
                    ],
                },
                options: baseOptions('g'),
            },
            calories: {
                type: 'bar',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Kalori Masuk',
                            data: trend.days.map((d) => d.kalori_kkal),
                            backgroundColor: '#2563eb',
                            borderRadius: 8,
                        },
                        {
                            type: 'line',
                            label: 'Target Kalori Diet',
                            data: labels.map(() => targetKalori),
                            borderColor: '#10b981',
                            borderDash: [6, 4],
                            borderWidth: 2,
                            pointRadius: 0,
                        },
                    ],
                },
                options: baseOptions('kkal'),
            },
            weight: {
                type: 'line',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Berat Badan',
                            data: trend.days.map((d) => d.berat_badan_kg),
                            borderColor: '#0d224f',
                            backgroundColor: 'rgba(29, 91, 214, 0.12)',
                            fill: true,
                            tension: 0.3,
                            spanGaps: true,
                            pointRadius: 4,
                        },
                        {
                            label: 'Target BB Ideal',
                            data: labels.map(() => targetBerat),
                            borderColor: '#10b981',
                            borderDash: [6, 4],
                            borderWidth: 2,
                            pointRadius: 0,
                        },
                    ],
                },
                options: baseOptions('kg'),
            },
            hydrationActivity: {
                type: 'bar',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Air Putih (ml)',
                            data: trend.days.map((d) => d.air_ml),
                            backgroundColor: '#0ea5e9',
                            borderRadius: 6,
                        },
                        {
                            label: 'Olahraga (menit × 50)',
                            data: trend.days.map((d) => d.aktivitas_menit * 50),
                            backgroundColor: '#1d5bd6',
                            borderRadius: 6,
                        },
                    ],
                },
                options: baseOptions('unit'),
            },
        };
    }, [trend]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        Tren Diet Mingguan &amp; Edukasi Gizi
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Pantau progres gula, kalori, berat badan, air putih, olahraga, serta artikel
                        resmi Kemenkes RI &amp; WHO.
                    </p>
                </div>

                <div role="tablist" className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-2xs">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'tren'}
                        onClick={() => setActiveTab('tren')}
                        className={[
                            'min-h-10 rounded-xl px-4 text-sm font-semibold',
                            activeTab === 'tren' ? 'bg-blue-600 text-white' : 'text-slate-600',
                        ].join(' ')}
                    >
                        Grafik Tren 7 Hari
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'artikel'}
                        onClick={() => setActiveTab('artikel')}
                        className={[
                            'min-h-10 rounded-xl px-4 text-sm font-semibold',
                            activeTab === 'artikel' ? 'bg-blue-600 text-white' : 'text-slate-600',
                        ].join(' ')}
                    >
                        Artikel Gizi ({articlesData.articles.length})
                    </button>
                </div>
            </div>

            {activeTab === 'tren' && (
                <div className="space-y-6">
                    {trendStatus === 'loading' && (
                        <div className="grid gap-5 lg:grid-cols-2">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="h-72 animate-pulse rounded-3xl border border-slate-200 bg-white" />
                            ))}
                        </div>
                    )}

                    {trendStatus === 'error' && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
                            <p className="font-bold">{trendError}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setTrendStatus('loading');
                                    setTrendReloadKey((p) => p + 1);
                                }}
                                className="mt-3 rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white"
                            >
                                Muat Ulang
                            </button>
                        </div>
                    )}

                    {trendStatus === 'success' && trend && (
                        <>
                            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">Rata-Rata Gula</p>
                                    <p className="mt-1 text-2xl font-extrabold text-amber-700">
                                        {trend.summary.avg_gula_gram}g
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        ~{trend.summary.avg_gula_sdt} sdt (batas {trend.targets.batas_gula_gram}g)
                                    </p>
                                </div>
                                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">Rata-Rata Kalori</p>
                                    <p className="mt-1 text-2xl font-extrabold text-blue-700">
                                        {trend.summary.avg_kalori_kkal} kkal
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Target: {trend.targets.target_kalori} kkal/hari
                                    </p>
                                </div>
                                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">Berat Badan Terkini</p>
                                    <p className="mt-1 text-2xl font-extrabold text-slate-900">
                                        {trend.summary.berat_terakhir_kg ?? '-'} kg
                                    </p>
                                    <p className="mt-0.5 text-xs text-emerald-700">
                                        Target ideal: {trend.targets.target_berat_kg} kg
                                    </p>
                                </div>
                                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">Air &amp; Olahraga</p>
                                    <p className="mt-1 text-2xl font-extrabold text-slate-900">
                                        {trend.summary.total_aktivitas_menit} mnt
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Rata air: {trend.summary.avg_air_ml} ml/hari
                                    </p>
                                </div>
                            </section>

                            {/* Radar Diet & Gula (WIB) */}
                            {Array.isArray(trend.radar_cards) && trend.radar_cards.length > 0 && (
                                <section className="space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h2 className="text-xs font-bold tracking-wider text-slate-600 uppercase">
                                            Radar Diet &amp; Gula Hari Ini (Non-Diagnostik)
                                        </h2>
                                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                            Zona Waktu: WIB (Asia/Jakarta)
                                        </span>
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

                            {chartConfigs && (
                                <section className="grid gap-5 lg:grid-cols-2">
                                    <TrendChartCard
                                        title="Asupan Gula Harian vs Batas (7 Hari)"
                                        subtitle="Hover grafik untuk melihat konversi sendok teh gula"
                                        badge="Kontrol Gula"
                                        config={chartConfigs.sugar}
                                    />
                                    <TrendChartCard
                                        title="Kalori Makan vs Target Diet (7 Hari)"
                                        subtitle="Perbandingan energi masuk terhadap target kalori personal"
                                        badge="Kalori Diet"
                                        config={chartConfigs.calories}
                                    />
                                    <TrendChartCard
                                        title="Progres Berat Badan vs Target Ideal"
                                        subtitle="Pemantauan perubahan berat badan secara berkala (kg)"
                                        badge="Proporsi BB"
                                        config={chartConfigs.weight}
                                    />
                                    <TrendChartCard
                                        title="Air Putih & Aktivitas Fisik (7 Hari)"
                                        subtitle="Kebiasaan pendukung metabolisme dan hidrasi diet"
                                        badge="Hidrasi & Gerak"
                                        config={chartConfigs.hydrationActivity}
                                    />
                                </section>
                            )}
                        </>
                    )}
                </div>
            )}

            {activeTab === 'artikel' && (
                <div className="space-y-5">
                    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="grid gap-3 sm:grid-cols-3">
                            <input
                                type="search"
                                value={articleFilters.search}
                                onChange={(e) => {
                                    setArticleStatus('loading');
                                    setArticleFilters((p) => ({ ...p, search: e.target.value }));
                                }}
                                placeholder="Cari artikel diet, gizi, atau gula..."
                                className="min-h-11 rounded-xl border border-slate-300 px-3.5 text-sm sm:col-span-2"
                            />
                            <select
                                value={articleFilters.kategori}
                                onChange={(e) => {
                                    setArticleStatus('loading');
                                    setArticleFilters((p) => ({ ...p, kategori: e.target.value }));
                                }}
                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                            >
                                <option value="">Semua Kategori</option>
                                {(articlesData.categories || []).map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </section>

                    {articleStatus === 'success' && (
                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {articlesData.articles.map((article) => (
                                <article
                                    key={article.id}
                                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                                >
                                    <div>
                                        <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                                            {article.kategori}
                                        </span>
                                        <h3 className="mt-3 text-base font-bold text-slate-900">
                                            {article.judul}
                                        </h3>
                                        <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                                            {article.isi_konten}
                                        </p>
                                    </div>
                                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                                        <a
                                            href={article.url_sumber}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="block truncate text-xs font-semibold text-blue-700 hover:underline"
                                        >
                                            {article.sumber} ↗
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() => setSelectedArticle(article)}
                                            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-800 hover:bg-blue-50 hover:text-blue-700"
                                        >
                                            Baca Lengkap
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <ArticleDetailModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />
        </div>
    );
}
