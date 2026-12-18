import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    createFoodLog,
    deleteFoodLog,
    evaluateDietRecommendations,
    fetchMasterSlugs,
    fetchMenus,
    fetchTodayDailyLog,
    updateTodayDailyLog,
} from '../../api/client';
import MenuDetailModal from '../../components/MenuDetailModal';
import ScientificSourcesModal from '../../components/ScientificSourcesModal';
import SugarGradeBadge from '../../components/SugarGradeBadge';
import { useAuth } from '../../context/AuthContext';
import { buildSlugLabelMap, dietGoalLabel, formatRupiah, sugarLevelMeta } from '../../utils/format';

function quotaBarColor(status) {
    if (status === 'melewati_batas') {
        return 'bg-rose-600';
    }
    if (status === 'mendekati_batas') {
        return 'bg-amber-500';
    }
    return 'bg-emerald-500';
}

function DietMenuCard({ menu, slugLabelMap, onDetail, onQuickLog, loggingId }) {
    const sugarMeta = sugarLevelMeta(menu.level_gula);

    return (
        <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
            <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${sugarMeta.badge}`}
                        >
                            <span className={`h-1.5 w-1.5 rounded-full ${sugarMeta.dot}`} />
                            {sugarMeta.label}
                        </span>
                        <SugarGradeBadge grade={menu.sugar_grade} gulaGram={menu.gula_gram} />
                        {menu.is_padang_local && (
                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                                Khas Padang
                            </span>
                        )}
                    </div>
                    <span className="text-xs font-semibold text-slate-500">
                        {menu.jenis === 'minuman' ? 'Minuman' : 'Makanan'} •{' '}
                        {menu.kategori_penyajian === 'masak' ? 'Bikin Sendiri' : 'Beli Sehat'}
                    </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-slate-900">{menu.nama_menu}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{menu.deskripsi}</p>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center">
                    <div>
                        <p className="text-[10px] font-semibold text-slate-500 uppercase">Kalori</p>
                        <p className="text-xs font-extrabold text-slate-900">{menu.kalori_kkal} kkal</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-semibold text-slate-500 uppercase">Gula</p>
                        <p className="text-xs font-extrabold text-slate-900">
                            {menu.gula_gram}g ({menu.gula_sdt} sdt)
                        </p>
                    </div>
                    <div>
                        <p className="text-[10px] font-semibold text-slate-500 uppercase">Protein</p>
                        <p className="text-xs font-extrabold text-blue-700">{menu.protein_gram}g</p>
                    </div>
                </div>

                {Array.isArray(menu.bahan_kurang) && menu.bahan_kurang.length > 0 && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/80 p-2.5">
                        <p className="text-[10px] font-bold tracking-wider text-amber-900 uppercase">
                            Bahan Sehat yang Perlu Ditambah
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1">
                            {menu.bahan_kurang.map((slug) => (
                                <span
                                    key={slug}
                                    className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-amber-900"
                                >
                                    + {slugLabelMap[slug] || slug}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3.5">
                <p className="text-[11px] font-medium text-blue-700">
                    📚 {menu.sumber_gizi || 'TKPI Kemenkes RI'}
                </p>
                <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Estimasi Biaya</span>
                    <span className="font-extrabold text-slate-900">
                        {formatRupiah(menu.estimasi_harga)}
                    </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => onDetail(menu)}
                        className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Gizi &amp; Cara Buat
                    </button>
                    <button
                        type="button"
                        disabled={loggingId === menu.id}
                        onClick={() => onQuickLog(menu)}
                        className="min-h-10 rounded-xl bg-blue-600 px-3 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                        {loggingId === menu.id ? 'Mencatat...' : '+ Catat Hari Ini'}
                    </button>
                </div>
            </div>
        </article>
    );
}

export default function MenuDietGulaPage() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('rekomendasi');
    const [masterSlugs, setMasterSlugs] = useState(null);
    const [selectedMenu, setSelectedMenu] = useState(null);
    const [sourcesOpen, setSourcesOpen] = useState(false);
    const [toast, setToast] = useState('');
    const [quickBahan, setQuickBahan] = useState([]);
    const [savingBahan, setSavingBahan] = useState(false);

    // Today intake & sugar/calorie/budget quotas
    const [todayIntake, setTodayIntake] = useState(null);
    const [intakeStatus, setIntakeStatus] = useState('loading');
    const [loggingId, setLoggingId] = useState(null);

    // 3-Tier Diet Recommendations
    const [recommendation, setRecommendation] = useState(null);
    const [recStatus, setRecStatus] = useState('loading');
    const [recReloadKey, setRecReloadKey] = useState(0);

    // Manual Food/Drink Log Form
    const [manualForm, setManualForm] = useState({
        nama_makanan: '',
        waktu_makan: 'minuman_camilan',
        porsi: 1,
        kalori_aktual: 150,
        gula_aktual_gram: 12,
        harga_aktual: 10000,
    });
    const [manualSubmitting, setManualSubmitting] = useState(false);
    const [manualError, setManualError] = useState('');

    // Katalog Filter (FR-11)
    const [filters, setFilters] = useState({
        search: '',
        jenis: '',
        level_gula: '',
        cocok_diet: '',
        alat_masak: '',
        padang_only: '',
    });
    const [catalogMenus, setCatalogMenus] = useState([]);
    const [catalogStatus, setCatalogStatus] = useState('loading');

    useEffect(() => {
        const controller = new AbortController();

        Promise.all([fetchMasterSlugs(controller.signal), fetchTodayDailyLog(controller.signal)])
            .then(([slugRes, logRes]) => {
                setMasterSlugs(slugRes.data);
                setTodayIntake(logRes.data);
                setQuickBahan(logRes.data?.daily_log?.bahan_tersedia || []);
                setIntakeStatus('success');
            })
            .catch((error) => {
                if (error.name !== 'AbortError') {
                    setIntakeStatus('error');
                }
            });

        return () => controller.abort();
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        evaluateDietRecommendations({}, controller.signal)
            .then((res) => {
                setRecommendation(res.data);
                setRecStatus('success');
            })
            .catch((error) => {
                if (error.name !== 'AbortError') {
                    setRecStatus('error');
                }
            });

        return () => controller.abort();
    }, [recReloadKey]);

    useEffect(() => {
        if (activeTab !== 'katalog') {
            return undefined;
        }

        const controller = new AbortController();

        fetchMenus(filters, controller.signal)
            .then((res) => {
                setCatalogMenus(res.data || []);
                setCatalogStatus('success');
            })
            .catch((error) => {
                if (error.name !== 'AbortError') {
                    setCatalogStatus('error');
                }
            });

        return () => controller.abort();
    }, [activeTab, filters]);

    const slugLabelMap = useMemo(() => buildSlugLabelMap(masterSlugs), [masterSlugs]);

    const handleToggleQuickBahan = (slug) => {
        setQuickBahan((prev) =>
            prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
        );
    };

    const handleApplyQuickBahan = async () => {
        setSavingBahan(true);
        setToast('');
        try {
            const res = await updateTodayDailyLog({ bahan_tersedia: quickBahan });
            setTodayIntake(res.data);
            setRecReloadKey((p) => p + 1);
            setToast('Bahan di rumah diperbarui — Tier 1 & Tier 2 langsung disesuaikan!');
        } catch (error) {
            setToast(error.message || 'Gagal memperbarui bahan di rumah.');
        } finally {
            setSavingBahan(false);
        }
    };

    const handleQuickLogMenu = async (menu) => {
        setLoggingId(menu.id);
        setToast('');

        try {
            const waktuMakan = menu.jenis === 'minuman' ? 'minuman_camilan' : 'siang';
            const res = await createFoodLog({
                menu_id: menu.id,
                waktu_makan: waktuMakan,
                porsi: 1,
            });
            setTodayIntake(res.data);
            setRecReloadKey((p) => p + 1);
            setToast(`"${menu.nama_menu}" dicatat (${menu.kalori_kkal} kkal, ${menu.gula_gram}g gula).`);
        } catch (error) {
            setToast(error.message || 'Gagal mencatat asupan.');
        } finally {
            setLoggingId(null);
        }
    };

    const handleManualSubmit = async (event) => {
        event.preventDefault();
        setManualSubmitting(true);
        setManualError('');

        try {
            const res = await createFoodLog({
                nama_makanan: manualForm.nama_makanan,
                waktu_makan: manualForm.waktu_makan,
                porsi: Number(manualForm.porsi),
                kalori_aktual: Number(manualForm.kalori_aktual),
                gula_aktual_gram: Number(manualForm.gula_aktual_gram),
                harga_aktual: Number(manualForm.harga_aktual || 0),
            });
            setTodayIntake(res.data);
            setRecReloadKey((p) => p + 1);
            setManualForm((prev) => ({ ...prev, nama_makanan: '' }));
            setToast('Asupan manual berhasil dicatat dan kuota harian diperbarui.');
        } catch (error) {
            setManualError(error.message || 'Gagal mencatat asupan manual.');
        } finally {
            setManualSubmitting(false);
        }
    };

    const handleDeleteLog = async (id) => {
        try {
            const res = await deleteFoodLog(id);
            setTodayIntake(res.data);
            setRecReloadKey((p) => p + 1);
            setToast('Item catatan asupan berhasil dihapus.');
        } catch (error) {
            setToast(error.message || 'Gagal menghapus item.');
        }
    };

    const gula = todayIntake?.gula;
    const kalori = todayIntake?.kalori;
    const budget = todayIntake?.budget;
    const tier1 = recommendation?.tiers?.tier_1_bikin_sendiri || [];
    const tier2 = recommendation?.tiers?.tier_2_tambah_bahan || [];
    const tier3 = recommendation?.tiers?.tier_3_beli_sehat || [];

    return (
        <div className="space-y-6">
            {/* Header + 3 Tabs */}
            <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        Menu Diet 3-Tier &amp; Pemantau Gula Harian
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Tujuan aktif:{' '}
                        <strong className="text-blue-700">
                            {dietGoalLabel(user?.profile?.tujuan_diet)}
                        </strong>{' '}
                        •{' '}
                        <Link to="/proporsi-target" className="font-semibold text-blue-700 hover:underline">
                            Ubah TB/BB, Alat &amp; Bahan &rarr;
                        </Link>
                    </p>
                </div>

                <div role="tablist" className="inline-flex flex-wrap rounded-2xl border border-slate-200 bg-white p-1 shadow-2xs">
                    {[
                        { id: 'rekomendasi', label: 'Rekomendasi 3-Tier' },
                        { id: 'tracker', label: `Tracker Gula & Kalori (${todayIntake?.food_logs?.length ?? 0})` },
                        { id: 'katalog', label: 'Katalog Gizi' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab.id}
                            onClick={() => {
                                if (tab.id === 'katalog' && activeTab !== 'katalog') {
                                    setCatalogStatus('loading');
                                }
                                setActiveTab(tab.id);
                            }}
                            className={[
                                'min-h-10 rounded-xl px-4 text-xs font-bold transition-colors sm:text-sm',
                                activeTab === tab.id
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-600 hover:text-slate-900',
                            ].join(' ')}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {toast && (
                <div role="status" className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
                    <span>✓ {toast}</span>
                    <button type="button" onClick={() => setToast('')} className="text-xs font-bold hover:underline">
                        Tutup
                    </button>
                </div>
            )}

            {/* 3 LIVE QUOTA PROGRESS BARS (GULA SENDOK TEH, KALORI, BUDGET) */}
            {intakeStatus === 'success' && gula && kalori && budget && (
                <section className="grid gap-4 md:grid-cols-3">
                    {/* GULA */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                        <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-slate-700">Asupan Gula Hari Ini</span>
                            <span className="text-amber-700">{gula.label}</span>
                        </div>
                        <p className="mt-1.5 text-lg font-extrabold text-slate-900">
                            {gula.total_gram}g / {gula.batas_gram}g{' '}
                            <span className="text-xs font-semibold text-slate-500">
                                (~{gula.total_sdt} / {gula.batas_sdt} sdt)
                            </span>
                        </p>
                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                style={{ width: `${Math.min(gula.persen, 100)}%` }}
                                className={`h-full rounded-full transition-all ${quotaBarColor(gula.status)}`}
                            />
                        </div>
                    </div>

                    {/* KALORI */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                        <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-slate-700">Kalori Diet Hari Ini</span>
                            <span className="text-blue-700">{kalori.label}</span>
                        </div>
                        <p className="mt-1.5 text-lg font-extrabold text-slate-900">
                            {kalori.total_kkal} / {kalori.target_kkal}{' '}
                            <span className="text-xs font-semibold text-slate-500">kkal</span>
                        </p>
                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                style={{ width: `${Math.min(kalori.persen, 100)}%` }}
                                className={`h-full rounded-full transition-all ${quotaBarColor(kalori.status)}`}
                            />
                        </div>
                    </div>

                    {/* BUDGET */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                        <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-slate-700">Pengeluaran Makan</span>
                            <span className="text-slate-500">{budget.label}</span>
                        </div>
                        <p className="mt-1.5 text-lg font-extrabold text-slate-900">
                            {formatRupiah(budget.total_pengeluaran)}
                            {budget.budget_awal !== null && (
                                <span className="text-xs font-semibold text-slate-500">
                                    {' '}
                                    / {formatRupiah(budget.budget_awal)}
                                </span>
                            )}
                        </p>
                        {budget.budget_awal !== null ? (
                            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                <div
                                    style={{ width: `${Math.min(budget.persen || 0, 100)}%` }}
                                    className={`h-full rounded-full transition-all ${quotaBarColor(budget.status)}`}
                                />
                            </div>
                        ) : (
                            <p className="mt-2 text-xs text-slate-500">
                                Mode tanpa batas budget aktif.
                            </p>
                        )}
                    </div>
                </section>
            )}

            {/* TAB 1: REKOMENDASI DIET 3-TIER */}
            {activeTab === 'rekomendasi' && (
                <div className="space-y-7">
                    {/* Quick Inline Bahan Selector to immediately unlock Tier 1 & 2 */}
                    {masterSlugs?.bahan_utama && (
                        <section className="rounded-3xl border border-blue-200 bg-white p-5 shadow-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-sm font-extrabold text-slate-900">
                                        Cek Cepat Bahan di Rumah (Aktifkan Tier 1 &amp; Tier 2)
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Centang bahan yang sedang ada di rumah/kos lalu klik{' '}
                                        <strong>Terapkan Bahan</strong> agar rekomendasi masak
                                        langsung muncul.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setSourcesOpen(true)}
                                        className="min-h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 hover:bg-slate-100"
                                    >
                                        📚 Referensi TKPI
                                    </button>
                                    <button
                                        type="button"
                                        disabled={savingBahan}
                                        onClick={handleApplyQuickBahan}
                                        className="min-h-9 rounded-xl bg-blue-700 px-4 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                                    >
                                        {savingBahan ? 'Memperbarui...' : 'Terapkan Bahan'}
                                    </button>
                                </div>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {masterSlugs.bahan_utama.map((item) => {
                                    const active = quickBahan.includes(item.slug);
                                    return (
                                        <button
                                            key={item.slug}
                                            type="button"
                                            onClick={() => handleToggleQuickBahan(item.slug)}
                                            className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                                                active
                                                    ? 'border-blue-600 bg-blue-600 text-white'
                                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                                            }`}
                                        >
                                            {active ? '✓ ' : '+ '}
                                            {item.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {recommendation?.fallback_notice && (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-950">
                            {recommendation.fallback_notice}
                        </div>
                    )}

                    {recStatus === 'loading' && (
                        <div className="grid gap-4 md:grid-cols-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white" />
                            ))}
                        </div>
                    )}

                    {recStatus === 'success' && (
                        <>
                            <section className="space-y-3">
                                <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-800 uppercase">
                                    Tier 1 • Bikin Sendiri Gizi &amp; Gula Terkontrol ({tier1.length})
                                </span>
                                {tier1.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
                                        Belum ada menu masak yang 100% cocok dengan bahan &amp; alat saat ini. Cek Tier 2 atau Tier 3 di bawah.
                                    </div>
                                ) : (
                                    <div className="grid gap-4 md:grid-cols-3">
                                        {tier1.map((menu) => (
                                            <DietMenuCard
                                                key={menu.id}
                                                menu={menu}
                                                slugLabelMap={slugLabelMap}
                                                onDetail={setSelectedMenu}
                                                onQuickLog={handleQuickLogMenu}
                                                loggingId={loggingId}
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>

                            <section className="space-y-3">
                                <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold tracking-wider text-amber-900 uppercase">
                                    Tier 2 • Bikin Sendiri + Tambah Bahan Sehat ({tier2.length})
                                </span>
                                {tier2.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
                                        Tidak ada menu tambahan bahan untuk kombinasi alat/bahan saat ini.
                                    </div>
                                ) : (
                                    <div className="grid gap-4 md:grid-cols-3">
                                        {tier2.map((menu) => (
                                            <DietMenuCard
                                                key={menu.id}
                                                menu={menu}
                                                slugLabelMap={slugLabelMap}
                                                onDetail={setSelectedMenu}
                                                onQuickLog={handleQuickLogMenu}
                                                loggingId={loggingId}
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>

                            <section className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex rounded-full bg-[#0d224f] px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
                                        Tier 3 • Beli Makanan / Minuman Sehat ({tier3.length})
                                    </span>
                                    {recommendation?.primary_tier === 'tier_3' && (
                                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                                            Sorotan Utama
                                        </span>
                                    )}
                                </div>
                                {tier3.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
                                        Belum ada opsi beli sehat dalam sisa budget saat ini.
                                    </div>
                                ) : (
                                    <div className="grid gap-4 md:grid-cols-3">
                                        {tier3.map((menu) => (
                                            <DietMenuCard
                                                key={menu.id}
                                                menu={menu}
                                                slugLabelMap={slugLabelMap}
                                                onDetail={setSelectedMenu}
                                                onQuickLog={handleQuickLogMenu}
                                                loggingId={loggingId}
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>
                        </>
                    )}
                </div>
            )}

            {/* TAB 2: TRACKER GULA & KALORI HARI INI */}
            {activeTab === 'tracker' && (
                <div className="grid gap-6 lg:grid-cols-12">
                    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
                        <h2 className="text-lg font-bold text-slate-900">
                            Catat Makanan / Minuman Manual
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Masukkan jajanan atau minuman di luar katalog (misal es teh manis, kue,
                            atau kopi susu) dengan pengali porsi otomatis.
                        </p>

                        {manualError && (
                            <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                                {manualError}
                            </p>
                        )}

                        <form onSubmit={handleManualSubmit} className="mt-4 space-y-3.5">
                            <div>
                                <label className="block text-xs font-bold text-slate-700">
                                    Nama Makanan / Minuman
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={manualForm.nama_makanan}
                                    onChange={(e) => setManualForm((p) => ({ ...p, nama_makanan: e.target.value }))}
                                    placeholder="Contoh: Es Teh Manis / Roti Cokelat"
                                    className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700">Waktu</label>
                                    <select
                                        value={manualForm.waktu_makan}
                                        onChange={(e) => setManualForm((p) => ({ ...p, waktu_makan: e.target.value }))}
                                        className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm"
                                    >
                                        <option value="pagi">Pagi</option>
                                        <option value="siang">Siang</option>
                                        <option value="malam">Malam</option>
                                        <option value="minuman_camilan">Minuman / Camilan</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700">Porsi</label>
                                    <input
                                        type="number"
                                        min="0.25"
                                        max="10"
                                        step="0.25"
                                        value={manualForm.porsi}
                                        onChange={(e) => setManualForm((p) => ({ ...p, porsi: e.target.value }))}
                                        className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2.5">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700">Kalori (kkal)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        required
                                        value={manualForm.kalori_aktual}
                                        onChange={(e) => setManualForm((p) => ({ ...p, kalori_aktual: e.target.value }))}
                                        className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-2.5 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700">Gula (gram)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.5"
                                        required
                                        value={manualForm.gula_aktual_gram}
                                        onChange={(e) => setManualForm((p) => ({ ...p, gula_aktual_gram: e.target.value }))}
                                        className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-2.5 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700">Harga (Rp)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="500"
                                        value={manualForm.harga_aktual}
                                        onChange={(e) => setManualForm((p) => ({ ...p, harga_aktual: e.target.value }))}
                                        className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-2.5 text-sm"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={manualSubmitting}
                                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                {manualSubmitting ? 'Menyimpan...' : '+ Simpan ke Catatan Hari Ini'}
                            </button>
                        </form>
                    </section>

                    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7">
                        <h2 className="text-lg font-bold text-slate-900">
                            Riwayat Asupan Hari Ini
                        </h2>
                        {!todayIntake?.food_logs?.length ? (
                            <p className="mt-4 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                                Belum ada makanan atau minuman tercatat hari ini.
                            </p>
                        ) : (
                            <ul className="mt-4 divide-y divide-slate-100">
                                {todayIntake.food_logs.map((item) => (
                                    <li key={item.id} className="flex items-center justify-between gap-3 py-3.5">
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">
                                                {item.nama_tampil}{' '}
                                                <span className="text-xs font-medium text-slate-500">
                                                    ({item.porsi} porsi • {item.waktu_makan})
                                                </span>
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-600">
                                                {item.kalori_aktual} kkal •{' '}
                                                <strong className="text-amber-800">
                                                    {item.gula_aktual_gram}g gula (~{item.gula_aktual_sdt} sdt)
                                                </strong>{' '}
                                                • {formatRupiah(item.harga_aktual)}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteLog(item.id)}
                                            className="min-h-9 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                        >
                                            Hapus
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            )}

            {/* TAB 3: KATALOG GIZI LENGKAP (FR-11) */}
            {activeTab === 'katalog' && (
                <div className="space-y-5">
                    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                            <input
                                type="search"
                                value={filters.search}
                                onChange={(e) => {
                                    setCatalogStatus('loading');
                                    setFilters((p) => ({ ...p, search: e.target.value }));
                                }}
                                placeholder="Cari makanan atau minuman..."
                                className="min-h-11 rounded-xl border border-slate-300 px-3.5 text-sm lg:col-span-2"
                            />
                            <select
                                value={filters.jenis}
                                onChange={(e) => {
                                    setCatalogStatus('loading');
                                    setFilters((p) => ({ ...p, jenis: e.target.value }));
                                }}
                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                            >
                                <option value="">Makanan &amp; Minuman</option>
                                <option value="makanan">Makanan</option>
                                <option value="minuman">Minuman</option>
                            </select>
                            <select
                                value={filters.level_gula}
                                onChange={(e) => {
                                    setCatalogStatus('loading');
                                    setFilters((p) => ({ ...p, level_gula: e.target.value }));
                                }}
                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                            >
                                <option value="">Semua Level Gula</option>
                                <option value="rendah">Hijau — Rendah Gula (≤ 5g)</option>
                                <option value="sedang">Kuning — Gula Sedang (6–15g)</option>
                                <option value="tinggi">Merah — Tinggi Gula (&gt; 15g)</option>
                            </select>
                            <select
                                value={filters.cocok_diet}
                                onChange={(e) => {
                                    setCatalogStatus('loading');
                                    setFilters((p) => ({ ...p, cocok_diet: e.target.value }));
                                }}
                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                            >
                                <option value="">Semua Tujuan Diet</option>
                                <option value="turun_bb">Turun BB</option>
                                <option value="jaga_bb">Jaga BB Ideal</option>
                                <option value="naik_bb">Naik BB Sehat</option>
                            </select>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setCatalogStatus('loading');
                                    setFilters((p) => ({
                                        ...p,
                                        padang_only: p.padang_only ? '' : '1',
                                    }));
                                }}
                                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                                    filters.padang_only
                                        ? 'border-amber-500 bg-amber-500 text-white'
                                        : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                                }`}
                            >
                                {filters.padang_only
                                    ? '✓ Menampilkan Khusus Kuliner Padang'
                                    : '★ Filter Khusus Kuliner Padang'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setSourcesOpen(true)}
                                className="text-xs font-bold text-blue-700 hover:underline"
                            >
                                📚 Lihat 5 Sumber Referensi Ilmiah Resmi (TKPI, Permenkes, WHO) ↗
                            </button>
                        </div>
                    </section>

                    {catalogStatus === 'loading' && (
                        <div className="grid gap-4 md:grid-cols-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white" />
                            ))}
                        </div>
                    )}

                    {catalogStatus === 'success' && (
                        <div className="grid gap-4 md:grid-cols-3">
                            {catalogMenus.map((menu) => (
                                <DietMenuCard
                                    key={menu.id}
                                    menu={menu}
                                    slugLabelMap={slugLabelMap}
                                    onDetail={setSelectedMenu}
                                    onQuickLog={handleQuickLogMenu}
                                    loggingId={loggingId}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}

            <MenuDetailModal
                menu={selectedMenu}
                slugLabelMap={slugLabelMap}
                onClose={() => setSelectedMenu(null)}
                onLogMenu={handleQuickLogMenu}
            />
            <ScientificSourcesModal open={sourcesOpen} onClose={() => setSourcesOpen(false)} />
        </div>
    );
}
