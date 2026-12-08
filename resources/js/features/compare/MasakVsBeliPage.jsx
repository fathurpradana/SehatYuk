import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMasterSlugs, fetchMenus, previewRecommendations } from '../../api/client';
import MenuDetailModal from '../../components/MenuDetailModal';
import { buildSlugLabelMap, formatRupiah } from '../../utils/format';
import { loadPantryState, savePantryState } from '../../utils/pantryStorage';

const BUDGET_PRESETS = [
    { label: 'Rp25.000 (Aman)', value: 25000 },
    { label: 'Rp12.000 (Tanggal Tua)', value: 12000 },
    { label: 'Rp0 (Stok Kos)', value: 0 },
    { label: '-Rp5.000 (Over Budget)', value: -5000 },
];

const BUDGET_BANNER_META = {
    safe: {
        badge: 'ANGGARAN AMAN',
        title: 'Sisa anggaran cukup (≥ Rp15.000)',
        description:
            'Kamu bisa memilih dari Tier 1 Siap Masak, Tier 2 Beli Tambahan Ringan, hingga Tier 3 Warteg sesuai kenyamanan.',
        style: 'border-emerald-200 bg-emerald-50/75 text-emerald-950',
        badgeStyle: 'bg-emerald-100 text-emerald-800',
    },
    survival_mode: {
        badge: 'MODE TANGGAL TUA',
        title: 'Mode Tanggal Tua aktif (Rp0 – Rp14.999)',
        description:
            'Tenang, sistem menyorot menu masak dari stok kos (Rp0) dan pilihan warteg ramah kantong di bawah Rp15.000.',
        style: 'border-amber-200 bg-amber-50/80 text-amber-950',
        badgeStyle: 'bg-amber-100 text-amber-900',
    },
    over_budget: {
        badge: 'MELEWATI ANGGARAN',
        title: 'Sisa anggaran di bawah Rp0',
        description:
            'Angka ditampilkan apa adanya agar tetap transparan. Sistem memprioritaskan menu masak dari stok Rp0 yang sudah kamu miliki.',
        style: 'border-rose-200 bg-rose-50/80 text-rose-950',
        badgeStyle: 'bg-rose-100 text-rose-800',
    },
};

function CardsSkeleton() {
    return (
        <div className="grid gap-4 md:grid-cols-3" aria-label="Memuat daftar menu">
            {[1, 2, 3].map((item) => (
                <div
                    key={item}
                    className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                >
                    <div className="h-5 w-24 rounded-full bg-slate-200" />
                    <div className="mt-3 h-6 w-3/4 rounded bg-slate-200" />
                    <div className="mt-2 h-4 w-full rounded bg-slate-100" />
                    <div className="mt-5 h-9 w-28 rounded-xl bg-slate-100" />
                </div>
            ))}
        </div>
    );
}

function MenuCard({ menu, slugLabelMap, onSelect, tierAccent }) {
    return (
        <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
            <div>
                <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${tierAccent}`}>
                        {menu.kategori === 'masak' ? 'Masak di Kos' : 'Terpaksa Beli / Warteg'}
                    </span>
                    {menu.tag && (
                        <span className="text-xs font-medium text-slate-500">{menu.tag}</span>
                    )}
                </div>

                <h3 className="mt-3 text-base font-bold text-slate-900">{menu.nama_menu}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{menu.deskripsi}</p>

                {Array.isArray(menu.bahan_kurang) && menu.bahan_kurang.length > 0 && (
                    <div className="mt-3.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3">
                        <p className="text-[11px] font-bold tracking-wider text-amber-900 uppercase">
                            Perlu Beli Tambahan Ringan
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {menu.bahan_kurang.map((slug) => (
                                <span
                                    key={slug}
                                    className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-amber-900 shadow-2xs"
                                >
                                    + {slugLabelMap[slug] || slug}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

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
                    <span className="text-sm font-extrabold text-slate-900">
                        {formatRupiah(menu.estimasi_harga)}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={() => onSelect(menu)}
                    className="inline-flex min-h-11 items-center rounded-xl bg-blue-50 px-3.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                >
                    Lihat Cara Buat
                </button>
            </div>
        </article>
    );
}

export default function MasakVsBeliPage() {
    const [pantry, setPantry] = useState(() => loadPantryState());
    const [activeTab, setActiveTab] = useState('rekomendasi');
    const [selectedMenu, setSelectedMenu] = useState(null);

    const [masterSlugs, setMasterSlugs] = useState(null);

    // 3-Tier recommendations state
    const [recommendation, setRecommendation] = useState(null);
    const [recStatus, setRecStatus] = useState('loading');
    const [recError, setRecError] = useState('');
    const [recReloadKey, setRecReloadKey] = useState(0);

    // Katalog filter state (FR-10)
    const [filters, setFilters] = useState({
        search: '',
        kategori: '',
        alat_masak: '',
        bahan_utama: '',
    });
    const [catalogMenus, setCatalogMenus] = useState([]);
    const [catalogStatus, setCatalogStatus] = useState('loading');
    const [catalogError, setCatalogError] = useState('');
    const [catalogReloadKey, setCatalogReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        fetchMasterSlugs(controller.signal)
            .then((response) => setMasterSlugs(response.data))
            .catch(() => {});

        return () => controller.abort();
    }, []);

    useEffect(() => {
        savePantryState(pantry);
    }, [pantry]);

    useEffect(() => {
        const controller = new AbortController();

        previewRecommendations(
            {
                alat_masak: pantry.alat_masak,
                bahan_tersedia: pantry.bahan_tersedia,
                sisa_anggaran: pantry.sisa_anggaran,
            },
            controller.signal
        )
            .then((response) => {
                setRecommendation(response.data);
                setRecStatus('success');
                setRecError('');
            })
            .catch((error) => {
                if (error.name === 'AbortError') {
                    return;
                }
                setRecError(error.message || 'Gagal memuat rekomendasi 3-tier.');
                setRecStatus('error');
            });

        return () => controller.abort();
    }, [pantry, recReloadKey]);

    useEffect(() => {
        if (activeTab !== 'katalog') {
            return undefined;
        }

        const controller = new AbortController();

        fetchMenus(filters, controller.signal)
            .then((response) => {
                setCatalogMenus(response.data || []);
                setCatalogStatus('success');
                setCatalogError('');
            })
            .catch((error) => {
                if (error.name === 'AbortError') {
                    return;
                }
                setCatalogError(error.message || 'Gagal memuat katalog menu.');
                setCatalogStatus('error');
            });

        return () => controller.abort();
    }, [activeTab, filters, catalogReloadKey]);

    const slugLabelMap = useMemo(() => buildSlugLabelMap(masterSlugs), [masterSlugs]);

    const updateBudget = (nextBudget) => {
        const parsed = Number.isNaN(Number(nextBudget)) ? 0 : Math.trunc(Number(nextBudget));
        setRecStatus('loading');
        setPantry((prev) => ({ ...prev, sisa_anggaran: parsed }));
    };

    const handleFilterChange = (field, value) => {
        setCatalogStatus('loading');
        setFilters((prev) => ({ ...prev, [field]: value }));
    };

    const handleResetFilters = () => {
        setCatalogStatus('loading');
        setFilters({ search: '', kategori: '', alat_masak: '', bahan_utama: '' });
    };

    const handleSwitchTab = (tab) => {
        if (tab === 'katalog' && activeTab !== 'katalog') {
            setCatalogStatus('loading');
        }
        setActiveTab(tab);
    };

    const budgetMeta =
        BUDGET_BANNER_META[recommendation?.budget_status || 'safe'] || BUDGET_BANNER_META.safe;

    const tier1 = recommendation?.tiers?.tier_1_siap_masak || [];
    const tier2 = recommendation?.tiers?.tier_2_beli_tambahan || [];
    const tier3 = recommendation?.tiers?.tier_3_terpaksa_beli || [];
    const isTier3Primary = recommendation?.primary_tier === 'tier_3';

    return (
        <div className="space-y-6 sm:space-y-7">
            {/* Page Header + View Switch */}
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        Masak vs Beli (Rekomendasi 3-Tier)
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
                        Urutan keputusan realistis dari stok kosmu dulu, beli tambahan ringan, baru
                        opsi terpaksa beli sesuai sisa anggaran.
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Mode tampilan menu"
                    className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-2xs"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'rekomendasi'}
                        onClick={() => handleSwitchTab('rekomendasi')}
                        className={[
                            'min-h-10 rounded-xl px-4 text-sm font-semibold transition-colors',
                            activeTab === 'rekomendasi'
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'text-slate-600 hover:text-slate-900',
                        ].join(' ')}
                    >
                        Rekomendasi 3-Tier
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'katalog'}
                        onClick={() => handleSwitchTab('katalog')}
                        className={[
                            'min-h-10 rounded-xl px-4 text-sm font-semibold transition-colors',
                            activeTab === 'katalog'
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'text-slate-600 hover:text-slate-900',
                        ].join(' ')}
                    >
                        Semua Katalog Menu
                    </button>
                </div>
            </div>

            {activeTab === 'rekomendasi' && (
                <div className="space-y-6">
                    {/* Active Pantry + Interactive Sisa Anggaran Bar */}
                    <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                        <div className="grid gap-6 lg:grid-cols-12">
                            <div className="lg:col-span-6">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold tracking-wider text-blue-700 uppercase">
                                        Kondisi Stok &amp; Alat Terpilih
                                    </span>
                                    <Link
                                        to="/stok-alat"
                                        className="text-xs font-semibold text-blue-700 hover:underline"
                                    >
                                        Ubah Stok &amp; Alat &rarr;
                                    </Link>
                                </div>

                                <div className="mt-3 flex flex-wrap gap-1.5">
                                    {pantry.alat_masak.length === 0 ? (
                                        <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                                            Belum ada alat dipilih
                                        </span>
                                    ) : (
                                        pantry.alat_masak.map((slug) => (
                                            <span
                                                key={slug}
                                                className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800"
                                            >
                                                Alat: {slugLabelMap[slug] || slug}
                                            </span>
                                        ))
                                    )}
                                </div>

                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                    {pantry.bahan_tersedia.length === 0 ? (
                                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                            Belum ada stok bahan
                                        </span>
                                    ) : (
                                        pantry.bahan_tersedia.map((slug) => (
                                            <span
                                                key={slug}
                                                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                                            >
                                                {slugLabelMap[slug] || slug}
                                            </span>
                                        ))
                                    )}
                                </div>
                            </div>

                            <div className="border-t border-slate-100 pt-4 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                                <label
                                    htmlFor="input-sisa-anggaran"
                                    className="block text-xs font-bold tracking-wider text-amber-800 uppercase"
                                >
                                    Sisa Anggaran Makan Hari Ini (Rp)
                                </label>
                                <div className="mt-2 flex flex-wrap items-center gap-3">
                                    <input
                                        id="input-sisa-anggaran"
                                        type="number"
                                        step="1000"
                                        value={pantry.sisa_anggaran}
                                        onChange={(event) => updateBudget(event.target.value)}
                                        className="min-h-11 w-44 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-bold text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
                                    />
                                    <span className="text-xs text-slate-500">
                                        Ubah angka untuk menguji Mode Tanggal Tua (&lt; Rp15.000)
                                    </span>
                                </div>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {BUDGET_PRESETS.map((preset) => (
                                        <button
                                            key={preset.value}
                                            type="button"
                                            onClick={() => updateBudget(preset.value)}
                                            className={[
                                                'min-h-9 rounded-lg border px-2.5 text-xs font-semibold transition-colors',
                                                pantry.sisa_anggaran === preset.value
                                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100',
                                            ].join(' ')}
                                        >
                                            {preset.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Budget Status Banner */}
                    {recStatus === 'success' && (
                        <section className={`rounded-2xl border p-4 sm:p-5 ${budgetMeta.style}`}>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <span
                                    className={`rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase ${budgetMeta.badgeStyle}`}
                                >
                                    {budgetMeta.badge}
                                </span>
                                <h2 className="text-sm font-bold sm:text-base">{budgetMeta.title}</h2>
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed opacity-90">
                                {budgetMeta.description}
                            </p>
                        </section>
                    )}

                    {/* Loading / Error State */}
                    {recStatus === 'loading' && <CardsSkeleton />}

                    {recStatus === 'error' && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
                            <p className="font-bold">Rekomendasi 3-tier gagal dimuat.</p>
                            <p className="mt-1 text-rose-800">{recError}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setRecStatus('loading');
                                    setRecReloadKey((prev) => prev + 1);
                                }}
                                className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800"
                            >
                                Muat Ulang
                            </button>
                        </div>
                    )}

                    {/* 3-Tier Sections */}
                    {recStatus === 'success' && (
                        <div className="space-y-8">
                            {/* TIER 1 */}
                            <section aria-labelledby="judul-tier-1" className="space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-[11px] font-bold tracking-wider text-blue-800 uppercase">
                                            Tier 1 • Siap Masak ({tier1.length})
                                        </span>
                                        <h2 id="judul-tier-1" className="mt-1.5 text-lg font-bold text-slate-900">
                                            Langsung Masak dari Stok &amp; Alat Kos
                                        </h2>
                                    </div>
                                </div>

                                {tier1.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
                                        Belum ada menu yang 100% cocok dengan kombinasi bahan dan alat
                                        saat ini. Cek Tier 2 (Beli Tambahan Ringan) atau Tier 3 di bawah.
                                    </div>
                                ) : (
                                    <div className="grid gap-4 md:grid-cols-3">
                                        {tier1.map((menu) => (
                                            <MenuCard
                                                key={menu.id}
                                                menu={menu}
                                                slugLabelMap={slugLabelMap}
                                                onSelect={setSelectedMenu}
                                                tierAccent="bg-blue-50 text-blue-700"
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>

                            {/* TIER 2 */}
                            <section aria-labelledby="judul-tier-2" className="space-y-4">
                                <div>
                                    <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold tracking-wider text-amber-900 uppercase">
                                        Tier 2 • Beli Tambahan Ringan ({tier2.length})
                                    </span>
                                    <h2 id="judul-tier-2" className="mt-1.5 text-lg font-bold text-slate-900">
                                        Alat Cocok &amp; Bahan ≥ 50% Sudah Ada
                                    </h2>
                                </div>

                                {tier2.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
                                        Tidak ada menu beli tambahan ringan untuk alat dan sisa anggaran
                                        saat ini.
                                    </div>
                                ) : (
                                    <div className="grid gap-4 md:grid-cols-3">
                                        {tier2.map((menu) => (
                                            <MenuCard
                                                key={menu.id}
                                                menu={menu}
                                                slugLabelMap={slugLabelMap}
                                                onSelect={setSelectedMenu}
                                                tierAccent="bg-amber-50 text-amber-800"
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>

                            {/* TIER 3 */}
                            <section
                                aria-labelledby="judul-tier-3"
                                className={[
                                    'space-y-4',
                                    isTier3Primary
                                        ? 'rounded-3xl border-2 border-blue-600/30 bg-blue-50/40 p-5 sm:p-6'
                                        : '',
                                ].join(' ')}
                            >
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex rounded-full bg-[#0d224f] px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
                                        Tier 3 • Terpaksa Beli / Warteg ({tier3.length})
                                    </span>
                                    {isTier3Primary && (
                                        <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-900">
                                            Sorotan Utama
                                        </span>
                                    )}
                                </div>
                                <h2 id="judul-tier-3" className="text-lg font-bold text-slate-900">
                                    Pilihan Beli Hemat Sesuai Sisa Anggaran
                                </h2>

                                {tier3.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
                                        Sisa anggaran saat ini di bawah estimasi menu warteg termurah.
                                        Prioritaskan menu masak stok Rp0 atau sesuaikan anggaran harian.
                                    </div>
                                ) : (
                                    <div className="grid gap-4 md:grid-cols-3">
                                        {tier3.map((menu) => (
                                            <MenuCard
                                                key={menu.id}
                                                menu={menu}
                                                slugLabelMap={slugLabelMap}
                                                onSelect={setSelectedMenu}
                                                tierAccent="bg-amber-50 text-amber-800"
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: FULL KATALOG MENU (FR-10) */}
            {activeTab === 'katalog' && (
                <div className="space-y-6">
                    <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                            <input
                                type="search"
                                value={filters.search}
                                onChange={(event) => handleFilterChange('search', event.target.value)}
                                placeholder="Cari nama menu atau tag..."
                                aria-label="Cari menu"
                                className="min-h-11 rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none lg:col-span-2"
                            />
                            <select
                                value={filters.kategori}
                                onChange={(event) => handleFilterChange('kategori', event.target.value)}
                                aria-label="Filter kategori"
                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                            >
                                <option value="">Semua Kategori</option>
                                <option value="masak">Masak di Kos</option>
                                <option value="warteg">Terpaksa Beli / Warteg</option>
                            </select>
                            <select
                                value={filters.alat_masak}
                                onChange={(event) => handleFilterChange('alat_masak', event.target.value)}
                                aria-label="Filter alat masak"
                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                            >
                                <option value="">Semua Alat Masak</option>
                                {(masterSlugs?.alat_masak || []).map((item) => (
                                    <option key={item.slug} value={item.slug}>
                                        {item.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filters.bahan_utama}
                                onChange={(event) => handleFilterChange('bahan_utama', event.target.value)}
                                aria-label="Filter bahan utama"
                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                            >
                                <option value="">Semua Bahan</option>
                                {(masterSlugs?.bahan_utama || []).map((item) => (
                                    <option key={item.slug} value={item.slug}>
                                        {item.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                            <span>Menampilkan {catalogMenus.length} menu aktif</span>
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="font-semibold text-blue-700 hover:underline"
                            >
                                Reset Filter
                            </button>
                        </div>
                    </section>

                    {catalogStatus === 'loading' && <CardsSkeleton />}

                    {catalogStatus === 'error' && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
                            <p className="font-bold">Gagal memuat katalog menu.</p>
                            <p className="mt-1 text-rose-800">{catalogError}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setCatalogStatus('loading');
                                    setCatalogReloadKey((prev) => prev + 1);
                                }}
                                className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800"
                            >
                                Muat Ulang
                            </button>
                        </div>
                    )}

                    {catalogStatus === 'success' && catalogMenus.length === 0 && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                            Tidak ada menu yang cocok dengan filter pencarianmu. Coba ubah kata kunci
                            atau reset filter.
                        </div>
                    )}

                    {catalogStatus === 'success' && catalogMenus.length > 0 && (
                        <div className="grid gap-4 md:grid-cols-3">
                            {catalogMenus.map((menu) => (
                                <MenuCard
                                    key={menu.id}
                                    menu={menu}
                                    slugLabelMap={slugLabelMap}
                                    onSelect={setSelectedMenu}
                                    tierAccent={
                                        menu.kategori === 'masak'
                                            ? 'bg-blue-50 text-blue-700'
                                            : 'bg-amber-50 text-amber-800'
                                    }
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
            />
        </div>
    );
}
