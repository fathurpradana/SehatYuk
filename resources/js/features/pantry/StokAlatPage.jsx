import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMasterSlugs, previewRecommendations } from '../../api/client';
import { BASIC_STOK_SLUGS, loadPantryState, savePantryState } from '../../utils/pantryStorage';

function LoadingGrid() {
    return (
        <div className="grid gap-6 lg:grid-cols-2" aria-label="Memuat daftar bahan dan alat">
            {[1, 2].map((panel) => (
                <div
                    key={panel}
                    className="animate-pulse rounded-3xl border border-slate-200 bg-white p-6"
                >
                    <div className="h-5 w-36 rounded-full bg-slate-200" />
                    <div className="mt-3 h-7 w-64 rounded bg-slate-200" />
                    <div className="mt-2 h-4 w-full rounded bg-slate-100" />
                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                        {[1, 2, 3, 4, 5, 6].map((item) => (
                            <div key={item} className="h-14 rounded-2xl bg-slate-100" />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function StokAlatPage() {
    const [initialPantry] = useState(() => loadPantryState());
    const [selectedIngredients, setSelectedIngredients] = useState(initialPantry.bahan_tersedia);
    const [selectedTools, setSelectedTools] = useState(initialPantry.alat_masak);
    const [sisaAnggaran] = useState(initialPantry.sisa_anggaran);

    const [masterSlugs, setMasterSlugs] = useState(null);
    const [slugStatus, setSlugStatus] = useState('loading');
    const [slugError, setSlugError] = useState('');
    const [slugReloadKey, setSlugReloadKey] = useState(0);

    const [preview, setPreview] = useState(null);
    const [previewStatus, setPreviewStatus] = useState('loading');
    const [previewError, setPreviewError] = useState('');
    const [previewReloadKey, setPreviewReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        fetchMasterSlugs(controller.signal)
            .then((response) => {
                setMasterSlugs(response.data);
                setSlugStatus('success');
            })
            .catch((error) => {
                if (error.name === 'AbortError') {
                    return;
                }
                setSlugError(error.message || 'Gagal memuat daftar bahan dan alat baku.');
                setSlugStatus('error');
            });

        return () => controller.abort();
    }, [slugReloadKey]);

    useEffect(() => {
        savePantryState({
            bahan_tersedia: selectedIngredients,
            alat_masak: selectedTools,
            sisa_anggaran: sisaAnggaran,
        });
    }, [selectedIngredients, selectedTools, sisaAnggaran]);

    useEffect(() => {
        if (slugStatus !== 'success') {
            return undefined;
        }

        const controller = new AbortController();

        previewRecommendations(
            {
                alat_masak: selectedTools,
                bahan_tersedia: selectedIngredients,
                sisa_anggaran: sisaAnggaran,
            },
            controller.signal
        )
            .then((response) => {
                setPreview(response.data);
                setPreviewStatus('success');
                setPreviewError('');
            })
            .catch((error) => {
                if (error.name === 'AbortError') {
                    return;
                }
                setPreviewError(error.message || 'Gagal menghitung kesiapan masak.');
                setPreviewStatus('error');
            });

        return () => controller.abort();
    }, [slugStatus, selectedTools, selectedIngredients, sisaAnggaran, previewReloadKey]);

    const toggleIngredient = (slug) => {
        setPreviewStatus('loading');
        setSelectedIngredients((prev) =>
            prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
        );
    };

    const toggleTool = (slug) => {
        setPreviewStatus('loading');
        setSelectedTools((prev) => {
            if (slug === 'tanpa_alat') {
                return prev.includes('tanpa_alat') ? [] : ['tanpa_alat'];
            }

            const withoutNoTool = prev.filter((item) => item !== 'tanpa_alat');
            if (withoutNoTool.includes(slug)) {
                return withoutNoTool.filter((item) => item !== slug);
            }

            return [...withoutNoTool, slug];
        });
    };

    const handleSelectBasicStock = () => {
        setPreviewStatus('loading');
        setSelectedIngredients([...BASIC_STOK_SLUGS]);
    };

    const handleClearIngredients = () => {
        setPreviewStatus('loading');
        setSelectedIngredients([]);
    };

    const handleRetrySlugs = () => {
        setSlugStatus('loading');
        setSlugError('');
        setSlugReloadKey((prev) => prev + 1);
    };

    const handleRetryPreview = () => {
        setPreviewStatus('loading');
        setPreviewError('');
        setPreviewReloadKey((prev) => prev + 1);
    };

    const ingredientsList = masterSlugs?.bahan_utama || [];
    const toolsList = masterSlugs?.alat_masak || [];

    const missingIngredientLabels = ingredientsList
        .filter((item) => !selectedIngredients.includes(item.slug))
        .slice(0, 3)
        .map((item) => item.label);

    return (
        <div className="space-y-6 sm:space-y-7">
            {/* Page Title */}
            <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    Cek Bahan Makanan &amp; Alat Tersedia
                </h1>
                <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
                    Tambahkan bahan yang ada dan pilih alat masakmu terlebih dahulu sebelum menentukan
                    pilihan makan.
                </p>
            </div>

            {/* Loading / Error State for Master Slugs */}
            {slugStatus === 'loading' && <LoadingGrid />}

            {slugStatus === 'error' && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
                    <p className="font-bold">Daftar bahan dan alat baku belum dapat dimuat.</p>
                    <p className="mt-1 text-rose-800">{slugError}</p>
                    <button
                        type="button"
                        onClick={handleRetrySlugs}
                        className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800"
                    >
                        Muat Ulang
                    </button>
                </div>
            )}

            {slugStatus === 'success' && (
                <>
                    {/* 2-Column Interactive Grid */}
                    <div className="grid gap-6 lg:grid-cols-2">
                        {/* TAHAP 1A: BAHAN MAKANAN */}
                        <section
                            aria-labelledby="judul-tahap-1a"
                            className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                                        Tahap 1A • Bahan Makanan
                                    </span>
                                    <h2
                                        id="judul-tahap-1a"
                                        className="mt-2.5 text-lg font-bold text-slate-900 sm:text-xl"
                                    >
                                        Bahan Makanan yang Tersedia
                                    </h2>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={handleSelectBasicStock}
                                        className="min-h-9 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                    >
                                        Stok Dasar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleClearIngredients}
                                        className="min-h-9 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                                    >
                                        Kosongkan
                                    </button>
                                </div>
                            </div>

                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                Centang bahan yang sudah ada di kos/kulkas. Jika kosong, biarkan tidak
                                tercentang agar sistem siapkan opsi beli tambahan atau terpaksa beli.
                            </p>

                            <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                {ingredientsList.map((item) => {
                                    const isSelected = selectedIngredients.includes(item.slug);

                                    return (
                                        <button
                                            key={item.slug}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => toggleIngredient(item.slug)}
                                            className={[
                                                'flex min-h-14 w-full items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left transition-all',
                                                isSelected
                                                    ? 'border-blue-600 bg-white shadow-xs ring-1 ring-blue-600/20'
                                                    : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white',
                                            ].join(' ')}
                                        >
                                            <span className="flex items-center gap-2.5">
                                                <span
                                                    aria-hidden="true"
                                                    className={
                                                        isSelected
                                                            ? 'text-sm font-bold text-blue-700'
                                                            : 'text-sm font-semibold text-slate-400'
                                                    }
                                                >
                                                    {isSelected ? '✓' : '+'}
                                                </span>
                                                <span
                                                    className={
                                                        isSelected
                                                            ? 'text-sm font-bold text-slate-900'
                                                            : 'text-sm font-medium text-slate-500'
                                                    }
                                                >
                                                    {item.label}
                                                </span>
                                            </span>
                                            <span
                                                className={
                                                    isSelected
                                                        ? 'shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700'
                                                        : 'shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700'
                                                }
                                            >
                                                {isSelected ? 'Ada' : 'Tidak Ada'}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        {/* TAHAP 1B: ALAT MASAK */}
                        <section
                            aria-labelledby="judul-tahap-1b"
                            className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
                        >
                            <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold tracking-wider text-amber-800 uppercase">
                                Tahap 1B • Alat Masak
                            </span>
                            <h2
                                id="judul-tahap-1b"
                                className="mt-2.5 text-lg font-bold text-slate-900 sm:text-xl"
                            >
                                Peralatan Memasak yang Dimiliki
                            </h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                Menu masak hanya akan diprioritaskan jika alatnya tersedia. Jika memilih
                                Tanpa Alat Masak, sistem langsung mengarahkan ke jalur terpaksa beli.
                            </p>

                            <div className="mt-5 space-y-3">
                                {toolsList.map((tool) => {
                                    const isSelected = selectedTools.includes(tool.slug);
                                    const isNoTool = tool.slug === 'tanpa_alat';

                                    return (
                                        <button
                                            key={tool.slug}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => toggleTool(tool.slug)}
                                            className={[
                                                'flex min-h-16 w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all',
                                                isSelected
                                                    ? isNoTool
                                                        ? 'border-amber-500 bg-amber-50/40 shadow-xs ring-1 ring-amber-500/20'
                                                        : 'border-blue-600 bg-white shadow-xs ring-1 ring-blue-600/20'
                                                    : 'border-slate-200 bg-slate-50/40 hover:border-slate-300 hover:bg-white',
                                            ].join(' ')}
                                        >
                                            <div className="min-w-0">
                                                <p
                                                    className={
                                                        isSelected
                                                            ? 'text-sm font-bold text-slate-900'
                                                            : 'text-sm font-semibold text-slate-600'
                                                    }
                                                >
                                                    <span
                                                        aria-hidden="true"
                                                        className="mr-2 inline-block"
                                                    >
                                                        {isSelected ? '✓' : '○'}
                                                    </span>
                                                    {tool.label}
                                                </p>
                                                {tool.description && (
                                                    <p className="mt-0.5 pl-5 text-xs leading-relaxed text-slate-500">
                                                        {tool.description}
                                                    </p>
                                                )}
                                            </div>
                                            <span
                                                className={
                                                    isSelected
                                                        ? isNoTool
                                                            ? 'shrink-0 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-900'
                                                            : 'shrink-0 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700'
                                                        : 'shrink-0 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-700'
                                                }
                                            >
                                                {isSelected
                                                    ? isNoTool
                                                        ? 'Aktif'
                                                        : 'Tersedia'
                                                    : 'Belum Ada'}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    </div>

                    {/* Bottom Status Kesiapan Banner (Live from RecommendationService) */}
                    <section
                        aria-live="polite"
                        className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#0d224f] via-[#123783] to-[#1d5bd6] p-6 text-white shadow-lg sm:p-7"
                    >
                        {previewStatus === 'error' ? (
                            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                                <div>
                                    <p className="text-base font-bold text-white">
                                        Status kesiapan belum dapat dihitung.
                                    </p>
                                    <p className="mt-1 text-sm text-blue-100">{previewError}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleRetryPreview}
                                    className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-white px-5 text-sm font-semibold text-slate-900 hover:bg-blue-50"
                                >
                                    Coba Hitung Ulang
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
                                <div className="max-w-3xl">
                                    <p className="text-base leading-snug font-extrabold text-white sm:text-lg">
                                        Status Kesiapan Masak Hari Ini:{' '}
                                        {previewStatus === 'loading' && !preview
                                            ? 'Mengevaluasi stok & alat...'
                                            : preview?.readiness?.headline}
                                    </p>
                                    <p className="mt-1.5 text-sm leading-relaxed text-blue-100">
                                        {preview?.readiness?.description ||
                                            'Sistem sedang mencocokkan bahan dan alat masakmu dengan katalog menu 3-tier.'}
                                        {missingIngredientLabels.length > 0 &&
                                            ` Bahan seperti ${missingIngredientLabels.join(', ')} belum tersedia—jika dibutuhkan, sistem menyiapkan opsi beli tambahan ringan atau warteg.`}
                                    </p>

                                    {preview?.counts && (
                                        <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                                            <span className="rounded-full bg-white/15 px-3 py-1 text-white">
                                                Tier 1 Siap Masak: {preview.counts.tier_1}
                                            </span>
                                            <span className="rounded-full bg-white/15 px-3 py-1 text-white">
                                                Tier 2 Beli Tambahan: {preview.counts.tier_2}
                                            </span>
                                            <span className="rounded-full bg-white/15 px-3 py-1 text-white">
                                                Tier 3 Warteg: {preview.counts.tier_3}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <Link
                                    to="/masak-vs-beli"
                                    className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-400"
                                >
                                    Lihat Rekomendasi Masak &amp; Beli
                                </Link>
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}
