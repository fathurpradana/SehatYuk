import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    analyzeMealPhoto,
    checkSugarLabel,
    createFoodLog,
    fetchPadangSwapMenus,
    generateMealPlan,
} from '../../api/client';
import ScientificSourcesModal from '../../components/ScientificSourcesModal';
import SugarGradeBadge from '../../components/SugarGradeBadge';
import { formatRupiah } from '../../utils/format';

const TABS = [
    { id: 'vision', label: 'Snap & Cek Gizi (AI)', badge: 'Foto' },
    { id: 'swap', label: 'Tukar Menu Padang', badge: 'Lokal' },
    { id: 'mealplan', label: 'Auto Meal Plan 1 Hari', badge: 'Otomatis' },
    { id: 'label', label: 'Cek Label Gula', badge: 'Grade A–D' },
];

const SLOT_META = {
    pagi: { label: 'Sarapan (Pagi)', waktu: 'pagi' },
    siang: { label: 'Makan Siang', waktu: 'siang' },
    malam: { label: 'Makan Malam', waktu: 'malam' },
    minuman_camilan: { label: 'Minuman / Camilan', waktu: 'minuman_camilan' },
};

const LABEL_PRESETS = [
    {
        label: 'Teh Kemasan 500ml (2 Sajian)',
        nama_produk: 'Teh Kemasan 500ml',
        gula_per_sajian_gram: '12',
        jumlah_sajian: '2',
        kalori_per_sajian: '60',
    },
    {
        label: 'Soda Kaleng 330ml',
        nama_produk: 'Minuman Soda Kaleng 330ml',
        gula_per_sajian_gram: '35',
        jumlah_sajian: '1',
        kalori_per_sajian: '145',
    },
    {
        label: 'Susu Low Fat Plain 250ml',
        nama_produk: 'Susu UHT Low Fat Plain',
        gula_per_sajian_gram: '10',
        jumlah_sajian: '1',
        kalori_per_sajian: '125',
    },
];

function fitBannerStyle(status) {
    if (status === 'melebihi_batas') {
        return 'border-rose-200 bg-rose-50 text-rose-950';
    }
    if (status === 'perlu_penyesuaian') {
        return 'border-amber-200 bg-amber-50 text-amber-950';
    }
    return 'border-emerald-200 bg-emerald-50 text-emerald-950';
}

export default function PadangFeaturesPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialTab = TABS.some((t) => t.id === searchParams.get('tab'))
        ? searchParams.get('tab')
        : 'vision';
    const [activeTab, setActiveTab] = useState(initialTab);
    const [sourcesOpen, setSourcesOpen] = useState(false);
    const [globalToast, setGlobalToast] = useState('');

    // Tab 1: AI Vision
    const [visionMode, setVisionMode] = useState('plate');
    const [visionWaktu, setVisionWaktu] = useState('siang');
    const [visionFile, setVisionFile] = useState(null);
    const [visionPreview, setVisionPreview] = useState('');
    const [visionLoading, setVisionLoading] = useState(false);
    const [visionError, setVisionError] = useState('');
    const [visionResult, setVisionResult] = useState(null);
    const [loggingVision, setLoggingVision] = useState(false);

    // Tab 2: Tukar Menu Padang
    const [swapItems, setSwapItems] = useState([]);
    const [swapSearch, setSwapSearch] = useState('');
    const [swapKategori, setSwapKategori] = useState('');
    const [swapLoading, setSwapLoading] = useState(false);
    const [loggingSwapId, setLoggingSwapId] = useState(null);

    // Tab 3: Auto Meal Plan
    const [planBudget, setPlanBudget] = useState('');
    const [mealPlan, setMealPlan] = useState(null);
    const [planLoading, setPlanLoading] = useState(false);
    const [shufflingSlot, setShufflingSlot] = useState('');
    const [planError, setPlanError] = useState('');
    const [loggingSlot, setLoggingSlot] = useState('');

    // Tab 4: Cek Label Gula Kemasan
    const [labelForm, setLabelForm] = useState({
        nama_produk: 'Teh Kemasan 500ml',
        gula_per_sajian_gram: '12',
        jumlah_sajian: '2',
        kalori_per_sajian: '60',
    });
    const [labelResult, setLabelResult] = useState(null);
    const [labelLoading, setLabelLoading] = useState(false);
    const [labelError, setLabelError] = useState('');
    const [loggingLabel, setLoggingLabel] = useState(false);

    const handleSelectTab = (tabId) => {
        setActiveTab(tabId);
        setSearchParams({ tab: tabId }, { replace: true });
    };

    // Load Padang Swap list whenever tab is active or filter changes
    useEffect(() => {
        if (activeTab !== 'swap') return undefined;
        const controller = new AbortController();

        const run = async () => {
            setSwapLoading(true);
            try {
                const res = await fetchPadangSwapMenus(
                    { search: swapSearch, kategori: swapKategori },
                    controller.signal
                );
                setSwapItems(res.data || []);
            } catch (error) {
                if (error.name !== 'AbortError') {
                    setSwapItems([]);
                }
            } finally {
                setSwapLoading(false);
            }
        };

        run();

        return () => controller.abort();
    }, [activeTab, swapSearch, swapKategori]);

    // Cleanup preview object URL
    useEffect(() => {
        return () => {
            if (visionPreview) {
                URL.revokeObjectURL(visionPreview);
            }
        };
    }, [visionPreview]);

    const handleFileChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        if (visionPreview) {
            URL.revokeObjectURL(visionPreview);
        }
        setVisionFile(file);
        setVisionPreview(URL.createObjectURL(file));
        setVisionResult(null);
        setVisionError('');
    };

    const handleAnalyzePhoto = async (event) => {
        event.preventDefault();
        if (!visionFile) {
            setVisionError('Pilih atau ambil foto makanan/label kemasan terlebih dahulu.');
            return;
        }
        setVisionLoading(true);
        setVisionError('');
        setGlobalToast('');

        try {
            const formData = new FormData();
            formData.append('image', visionFile);
            formData.append('mode', visionMode);
            formData.append('waktu_makan', visionWaktu);

            const res = await analyzeMealPhoto(formData);
            setVisionResult(res.data);
        } catch (error) {
            setVisionError(error.message || 'Gagal menganalisis foto.');
        } finally {
            setVisionLoading(false);
        }
    };

    const handleLogVisionResult = async () => {
        if (!visionResult) return;
        setLoggingVision(true);
        setGlobalToast('');
        try {
            const namaRingkas =
                (visionResult.detected_items || [])
                    .map((i) => i.nama)
                    .slice(0, 3)
                    .join(' + ') || 'Hasil Foto SehatYuk';

            await createFoodLog({
                nama_makanan: namaRingkas,
                waktu_makan: visionWaktu,
                porsi: 1,
                kalori_aktual: visionResult.totals?.kalori_kkal || 0,
                gula_aktual_gram: visionResult.totals?.gula_gram || 0,
                harga_aktual: 0,
            });
            setGlobalToast(
                `Berhasil dicatat ke log harian: "${namaRingkas}" (+${visionResult.totals?.kalori_kkal} kkal, +${visionResult.totals?.gula_gram} g gula).`
            );
        } catch (error) {
            setVisionError(error.message || 'Gagal mencatat ke log harian.');
        } finally {
            setLoggingVision(false);
        }
    };

    const handleLogSwapAlternative = async (item) => {
        const alt = item.alternatif_sehat;
        if (!alt) return;
        setLoggingSwapId(item.id);
        setGlobalToast('');
        try {
            if (alt.menu_id) {
                await createFoodLog({
                    menu_id: alt.menu_id,
                    waktu_makan: item.kategori === 'minuman' ? 'minuman_camilan' : 'siang',
                    porsi: 1,
                });
            } else {
                await createFoodLog({
                    nama_makanan: alt.nama_menu,
                    waktu_makan: item.kategori === 'minuman' ? 'minuman_camilan' : 'siang',
                    porsi: 1,
                    kalori_aktual: alt.kalori_kkal,
                    gula_aktual_gram: alt.gula_gram,
                    harga_aktual: 0,
                });
            }
            setGlobalToast(
                `Pilihan sehat "${alt.nama_menu}" dicatat! Kamu hemat ${alt.hemat_kalori} kkal & ${alt.hemat_gula_gram} g gula.`
            );
        } catch (error) {
            setGlobalToast(error.message || 'Gagal mencatat alternatif sehat.');
        } finally {
            setLoggingSwapId(null);
        }
    };

    const handleGenerateFullPlan = async () => {
        setPlanLoading(true);
        setPlanError('');
        setGlobalToast('');
        try {
            const payload = {
                slot: 'all',
                ...(planBudget !== '' ? { budget_harian: Number(planBudget) } : {}),
            };
            const res = await generateMealPlan(payload);
            setMealPlan(res.data);
        } catch (error) {
            setPlanError(error.message || 'Gagal menyusun rencana makan harian.');
        } finally {
            setPlanLoading(false);
        }
    };

    const handleShuffleSlot = async (slotKey) => {
        if (!mealPlan) return;
        setShufflingSlot(slotKey);
        setPlanError('');
        try {
            const currentIds = Object.values(mealPlan.plan || {})
                .filter(Boolean)
                .map((m) => m.id);

            const res = await generateMealPlan({
                slot: slotKey,
                exclude_menu_ids: currentIds,
                ...(planBudget !== '' ? { budget_harian: Number(planBudget) } : {}),
            });

            const nextSlotMenu = res.data?.plan?.[slotKey];
            if (nextSlotMenu) {
                setMealPlan((prev) => {
                    const updatedPlan = { ...prev.plan, [slotKey]: nextSlotMenu };
                    const vals = Object.values(updatedPlan).filter(Boolean);
                    const totalKalori = vals.reduce((acc, m) => acc + (m.kalori_kkal || 0), 0);
                    const totalGula = Number(
                        vals.reduce((acc, m) => acc + Number(m.gula_gram || 0), 0).toFixed(1)
                    );
                    const totalProtein = Number(
                        vals.reduce((acc, m) => acc + Number(m.protein_gram || 0), 0).toFixed(1)
                    );
                    const totalHarga = vals.reduce((acc, m) => acc + (m.estimasi_harga || 0), 0);

                    return {
                        ...prev,
                        plan: updatedPlan,
                        summary: {
                            total_kalori: totalKalori,
                            total_gula_gram: totalGula,
                            total_gula_sdt: Number((totalGula / 4).toFixed(1)),
                            total_protein_gram: totalProtein,
                            total_estimasi_harga: totalHarga,
                            status_gula:
                                totalGula <= (prev.target?.batas_gula_gram || 25)
                                    ? 'aman'
                                    : 'melebihi_batas',
                        },
                    };
                });
            }
        } catch (error) {
            setPlanError(error.message || 'Gagal mengacak ulang menu.');
        } finally {
            setShufflingSlot('');
        }
    };

    const handleLogPlanSlot = async (slotKey, menu) => {
        if (!menu) return;
        setLoggingSlot(slotKey);
        setGlobalToast('');
        try {
            await createFoodLog({
                menu_id: menu.id,
                waktu_makan: SLOT_META[slotKey].waktu,
                porsi: 1,
            });
            setGlobalToast(`"${menu.nama_menu}" berhasil dicatat untuk ${SLOT_META[slotKey].label}.`);
        } catch (error) {
            setPlanError(error.message || 'Gagal mencatat menu rencana.');
        } finally {
            setLoggingSlot('');
        }
    };

    const handleCheckLabel = async (event) => {
        event.preventDefault();
        setLabelLoading(true);
        setLabelError('');
        setGlobalToast('');
        try {
            const res = await checkSugarLabel({
                nama_produk: labelForm.nama_produk,
                gula_per_sajian_gram: Number(labelForm.gula_per_sajian_gram || 0),
                jumlah_sajian: Number(labelForm.jumlah_sajian || 1),
                kalori_per_sajian:
                    labelForm.kalori_per_sajian === ''
                        ? null
                        : Number(labelForm.kalori_per_sajian),
            });
            setLabelResult(res.data);
        } catch (error) {
            setLabelError(error.message || 'Gagal menghitung label gula kemasan.');
        } finally {
            setLabelLoading(false);
        }
    };

    const handleLogLabelResult = async () => {
        if (!labelResult) return;
        setLoggingLabel(true);
        setGlobalToast('');
        try {
            await createFoodLog({
                nama_makanan: labelResult.nama_produk,
                waktu_makan: 'minuman_camilan',
                porsi: 1,
                kalori_aktual: labelResult.total_kalori_kkal || 0,
                gula_aktual_gram: labelResult.total_gula_gram || 0,
                harga_aktual: 0,
            });
            setGlobalToast(
                `"${labelResult.nama_produk}" dicatat (+${labelResult.total_gula_gram} g gula / ${labelResult.total_gula_sdt} sdt).`
            );
        } catch (error) {
            setLabelError(error.message || 'Gagal mencatat ke log harian.');
        } finally {
            setLoggingLabel(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Hero Banner */}
            <section className="rounded-3xl bg-gradient-to-r from-[#0d224f] via-[#123783] to-[#1d5bd6] p-6 text-white shadow-lg sm:p-7">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold tracking-wider text-blue-100 uppercase">
                                SehatYuk Padang v4.0 • Fitur Unggulan
                            </span>
                            <span className="inline-flex rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold text-amber-200">
                                Referensi TKPI Kemenkes RI &amp; WHO
                            </span>
                        </div>
                        <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                            Analisis Foto Piring, Tukar Menu Padang &amp; Cek Gula
                        </h1>
                        <p className="mt-1.5 max-w-2xl text-sm text-blue-100">
                            Dirancang khusus untuk gaya hidup sehat masyarakat &amp; mahasiswa di Kota
                            Padang—tetap nikmati kuliner lokal tanpa jebol kalori dan gula harian.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setSourcesOpen(true)}
                        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 px-4 text-xs font-bold text-white transition hover:bg-white/25"
                    >
                        Lihat 5 Referensi Ilmiah Resmi
                    </button>
                </div>

                {/* 4 Feature Tabs */}
                <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {TABS.map((tab) => {
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => handleSelectTab(tab.id)}
                                className={[
                                    'flex items-center justify-between rounded-2xl px-4 py-3 text-left text-xs font-bold transition',
                                    active
                                        ? 'bg-white text-[#0d224f] shadow-md'
                                        : 'border border-white/20 bg-white/10 text-blue-50 hover:bg-white/20',
                                ].join(' ')}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={[
                                        'rounded-full px-2 py-0.5 text-[10px] font-extrabold',
                                        active
                                            ? 'bg-blue-100 text-blue-800'
                                            : 'bg-white/15 text-blue-100',
                                    ].join(' ')}
                                >
                                    {tab.badge}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </section>

            {globalToast && (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
                    <span>{globalToast}</span>
                    <button
                        type="button"
                        onClick={() => setGlobalToast('')}
                        className="text-xs font-bold text-emerald-700 hover:underline"
                    >
                        Tutup
                    </button>
                </div>
            )}

            {/* =============================================================== */}
            {/* TAB 1: SNAP & CEK GIZI (AI VISION) */}
            {/* =============================================================== */}
            {activeTab === 'vision' && (
                <section className="grid gap-6 lg:grid-cols-12">
                    <form
                        onSubmit={handleAnalyzePhoto}
                        className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5"
                    >
                        <div>
                            <h2 className="text-lg font-extrabold text-slate-900">
                                Snap &amp; Cek Gizi dari Foto
                            </h2>
                            <p className="mt-1 text-xs text-slate-600">
                                Foto piring makan (misal Nasi Padang, Soto Padang, lauk rumahan) atau
                                tabel Informasi Nilai Gizi pada minuman kemasan.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setVisionMode('plate')}
                                className={[
                                    'rounded-xl border px-3 py-2.5 text-xs font-bold transition',
                                    visionMode === 'plate'
                                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                                ].join(' ')}
                            >
                                Foto Piring / Makanan
                            </button>
                            <button
                                type="button"
                                onClick={() => setVisionMode('nutrition_label')}
                                className={[
                                    'rounded-xl border px-3 py-2.5 text-xs font-bold transition',
                                    visionMode === 'nutrition_label'
                                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                                ].join(' ')}
                            >
                                Foto Label Kemasan
                            </button>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700">
                                Waktu Makan
                            </label>
                            <select
                                value={visionWaktu}
                                onChange={(e) => setVisionWaktu(e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                            >
                                <option value="pagi">Sarapan (Pagi)</option>
                                <option value="siang">Makan Siang</option>
                                <option value="malam">Makan Malam</option>
                                <option value="minuman_camilan">Minuman / Camilan</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700">
                                Pilih / Ambil Foto (JPG, PNG, WEBP maks 5MB)
                            </label>
                            <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 p-5 text-center transition hover:border-blue-400 hover:bg-blue-50">
                                {visionPreview ? (
                                    <img
                                        src={visionPreview}
                                        alt="Pratinjau foto makanan"
                                        className="max-h-56 rounded-xl object-contain shadow-xs"
                                    />
                                ) : (
                                    <div className="space-y-1.5">
                                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">
                                            📷
                                        </span>
                                        <p className="text-sm font-bold text-slate-800">
                                            Klik untuk unggah atau buka kamera
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            Pastikan makanan atau label gizi terlihat jelas
                                        </p>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    capture="environment"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </label>
                        </div>

                        {visionError && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                                {visionError}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={visionLoading || !visionFile}
                            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-blue-700 px-4 text-sm font-bold text-white shadow-xs transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {visionLoading ? 'Menganalisis Gizi Foto...' : 'Analisis Gizi Sekarang'}
                        </button>
                    </form>

                    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
                        {!visionResult ? (
                            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
                                    🍽️
                                </span>
                                <h3 className="mt-4 text-base font-extrabold text-slate-900">
                                    Hasil Analisis Piring &amp; Kecocokan Diet
                                </h3>
                                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
                                    Unggah foto piring makanan atau label minuman di sebelah kiri.
                                    SehatYuk akan mengidentifikasi komponen makanan, estimasi kalori
                                    &amp; sendok teh gula, keseimbangan <strong>Isi Piringku</strong>
                                    , serta apakah sajian cocok dengan sisa target harianmu.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-5">
                                <div
                                    className={`rounded-2xl border p-4 ${fitBannerStyle(visionResult.diet_fit?.status)}`}
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-sm font-extrabold">
                                            {visionResult.diet_fit?.label}
                                        </span>
                                        <SugarGradeBadge
                                            grade={visionResult.totals?.sugar_grade}
                                            showLabel
                                        />
                                    </div>
                                    <p className="mt-1.5 text-xs leading-relaxed">
                                        {visionResult.diet_fit?.alasan}
                                    </p>
                                    <p className="mt-2 rounded-xl bg-white/70 px-3 py-2 text-xs font-semibold">
                                        Saran: {visionResult.diet_fit?.saran_penyesuaian}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                        <p className="text-[11px] font-semibold text-slate-500">
                                            Total Kalori
                                        </p>
                                        <p className="mt-1 text-lg font-extrabold text-slate-900">
                                            {visionResult.totals?.kalori_kkal} kkal
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                        <p className="text-[11px] font-semibold text-slate-500">
                                            Total Gula
                                        </p>
                                        <p className="mt-1 text-lg font-extrabold text-slate-900">
                                            {visionResult.totals?.gula_gram} g
                                        </p>
                                        <p className="text-[11px] font-semibold text-blue-700">
                                            ~{visionResult.totals?.gula_sdt} sdt
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                        <p className="text-[11px] font-semibold text-slate-500">
                                            Protein
                                        </p>
                                        <p className="mt-1 text-lg font-extrabold text-slate-900">
                                            {visionResult.totals?.protein_gram} g
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                        <p className="text-[11px] font-semibold text-slate-500">
                                            Serat
                                        </p>
                                        <p className="mt-1 text-lg font-extrabold text-slate-900">
                                            {visionResult.totals?.serat_gram} g
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs font-extrabold tracking-wider text-slate-700 uppercase">
                                        Komponen Terdeteksi
                                    </p>
                                    <div className="mt-2 space-y-2">
                                        {(visionResult.detected_items || []).map((item, idx) => (
                                            <div
                                                key={`${item.nama}-${idx}`}
                                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
                                            >
                                                <div>
                                                    <p className="font-bold text-slate-900">
                                                        {item.nama}{' '}
                                                        <span className="font-normal text-slate-500">
                                                            ({item.estimasi_porsi})
                                                        </span>
                                                    </p>
                                                    <p className="text-[11px] text-blue-700">
                                                        Rujukan: {item.sumber_gizi}
                                                    </p>
                                                </div>
                                                <div className="text-right font-semibold text-slate-700">
                                                    <span>{item.kalori_kkal} kkal</span> •{' '}
                                                    <span>{item.gula_gram}g gula</span> •{' '}
                                                    <span>{item.protein_gram}g prot</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
                                    <p className="text-xs font-extrabold tracking-wider text-blue-900 uppercase">
                                        Evaluasi Isi Piringku (Permenkes No. 41/2014)
                                    </p>
                                    <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                                        {[
                                            ['Karbohidrat', visionResult.isi_piringku?.karbohidrat_ok],
                                            ['Lauk Protein', visionResult.isi_piringku?.protein_ok],
                                            ['Sayur', visionResult.isi_piringku?.sayur_ok],
                                            ['Buah', visionResult.isi_piringku?.buah_ok],
                                        ].map(([label, ok]) => (
                                            <div
                                                key={label}
                                                className={`rounded-xl border px-3 py-2 text-center text-xs font-bold ${
                                                    ok
                                                        ? 'border-emerald-200 bg-emerald-100 text-emerald-900'
                                                        : 'border-slate-200 bg-white text-slate-500'
                                                }`}
                                            >
                                                {ok ? '✓ ' : '○ '}
                                                {label}
                                            </div>
                                        ))}
                                    </div>
                                    <p className="mt-2.5 text-xs text-slate-700">
                                        {visionResult.isi_piringku?.catatan}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                    <p className="max-w-md text-[11px] text-slate-500">
                                        {visionResult.disclaimer}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={handleLogVisionResult}
                                        disabled={loggingVision}
                                        className="inline-flex min-h-10 items-center justify-center rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
                                    >
                                        {loggingVision
                                            ? 'Menyimpan...'
                                            : '+ Catat ke Log Hari Ini'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* =============================================================== */}
            {/* TAB 2: TUKAR MENU PADANG + SETARA OLAHRAGA */}
            {/* =============================================================== */}
            {activeTab === 'swap' && (
                <section className="space-y-4">
                    <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                        <input
                            type="search"
                            value={swapSearch}
                            onChange={(e) => setSwapSearch(e.target.value)}
                            placeholder="Cari kuliner Padang (contoh: Teh Talua, Rendang, Es Tebak, Bubur Kampiun)..."
                            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none sm:max-w-md"
                        />
                        <div className="flex flex-wrap gap-2">
                            {[
                                ['', 'Semua'],
                                ['makanan', 'Makanan'],
                                ['minuman', 'Minuman'],
                            ].map(([val, label]) => (
                                <button
                                    key={label}
                                    type="button"
                                    onClick={() => setSwapKategori(val)}
                                    className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                                        swapKategori === val
                                            ? 'bg-blue-700 text-white'
                                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {swapLoading ? (
                        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                            Memuat katalog Tukar Menu Padang...
                        </div>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2">
                            {swapItems.map((item) => (
                                <article
                                    key={item.id}
                                    className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div>
                                                <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                                    {item.kategori === 'minuman'
                                                        ? 'Minuman Populer'
                                                        : 'Kuliner Padang'}
                                                </span>
                                                <h3 className="mt-0.5 text-base font-extrabold text-slate-900">
                                                    {item.nama_kuliner}
                                                </h3>
                                            </div>
                                            <SugarGradeBadge grade={item.sugar_grade} showLabel />
                                        </div>

                                        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                                            <div className="rounded-xl bg-slate-50 p-2.5">
                                                <p className="text-[10px] font-semibold text-slate-500">
                                                    Kalori
                                                </p>
                                                <p className="text-sm font-extrabold text-slate-900">
                                                    {item.kalori_kkal} kkal
                                                </p>
                                            </div>
                                            <div className="rounded-xl bg-rose-50/80 p-2.5">
                                                <p className="text-[10px] font-semibold text-rose-700">
                                                    Gula
                                                </p>
                                                <p className="text-sm font-extrabold text-rose-900">
                                                    {item.gula_gram} g (~{item.gula_sdt} sdt)
                                                </p>
                                            </div>
                                            <div className="rounded-xl bg-amber-50 p-2.5">
                                                <p className="text-[10px] font-semibold text-amber-800">
                                                    Jogging
                                                </p>
                                                <p className="text-sm font-extrabold text-amber-950">
                                                    ~{item.setara_olahraga?.jogging_menit} mnt
                                                </p>
                                            </div>
                                        </div>

                                        <p className="mt-3 rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-2 text-xs font-medium text-blue-950">
                                            🏃 {item.setara_olahraga?.konteks_lokal}
                                        </p>

                                        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="text-[11px] font-extrabold tracking-wider text-emerald-800 uppercase">
                                                    Tukar Versi Lebih Sehat
                                                </span>
                                                <SugarGradeBadge
                                                    grade={item.alternatif_sehat?.sugar_grade}
                                                />
                                            </div>
                                            <p className="mt-1 text-sm font-extrabold text-emerald-950">
                                                {item.alternatif_sehat?.nama_menu}
                                            </p>
                                            <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold">
                                                <span className="rounded-full bg-white px-2.5 py-1 text-emerald-800 shadow-2xs">
                                                    Hemat {item.alternatif_sehat?.hemat_kalori} kkal
                                                </span>
                                                <span className="rounded-full bg-white px-2.5 py-1 text-emerald-800 shadow-2xs">
                                                    Hemat {item.alternatif_sehat?.hemat_gula_gram} g
                                                    gula ({item.alternatif_sehat?.hemat_gula_sdt}{' '}
                                                    sdt)
                                                </span>
                                            </div>
                                            <p className="mt-2 text-xs leading-relaxed text-emerald-950/85">
                                                Tips: {item.alternatif_sehat?.tips_pesan}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                                        <span className="text-[11px] text-slate-400">
                                            {item.sumber_gizi}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleLogSwapAlternative(item)}
                                            disabled={loggingSwapId === item.id}
                                            className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-xl bg-blue-700 px-3.5 text-xs font-bold text-white transition hover:bg-blue-800 disabled:opacity-60"
                                        >
                                            {loggingSwapId === item.id
                                                ? 'Mencatat...'
                                                : '+ Catat Versi Sehat'}
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* =============================================================== */}
            {/* TAB 3: AUTO MEAL PLAN HARIAN */}
            {/* =============================================================== */}
            {activeTab === 'mealplan' && (
                <section className="space-y-5">
                    <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-end sm:justify-between">
                        <div className="space-y-1">
                            <h2 className="text-lg font-extrabold text-slate-900">
                                Susunkan Rencana Makan 1 Hari Otomatis
                            </h2>
                            <p className="text-xs text-slate-600">
                                Sistem meracik paket Pagi, Siang, Malam, dan Minuman sesuai target
                                kalori, batas gula, dan alat masak di profilmu.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-end gap-3">
                            <div>
                                <label className="block text-[11px] font-bold text-slate-600">
                                    Budget Harian (Opsional)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="5000"
                                    value={planBudget}
                                    onChange={(e) => setPlanBudget(e.target.value)}
                                    placeholder="Misal: 40000"
                                    className="mt-1 w-40 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium focus:border-blue-600 focus:outline-none"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={handleGenerateFullPlan}
                                disabled={planLoading}
                                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-5 text-sm font-bold text-white shadow-xs transition hover:bg-blue-800 disabled:opacity-60"
                            >
                                {planLoading ? 'Menyusun...' : '✨ Buatkan Menu Hari Ini'}
                            </button>
                        </div>
                    </div>

                    {planError && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
                            {planError}
                        </div>
                    )}

                    {mealPlan && (
                        <>
                            <div className="grid gap-3 sm:grid-cols-4">
                                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">
                                        Total Kalori Rencana
                                    </p>
                                    <p className="mt-1 text-xl font-extrabold text-slate-900">
                                        {mealPlan.summary?.total_kalori} kkal
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                        Target: {mealPlan.target?.kalori_harian} kkal
                                    </p>
                                </div>
                                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">
                                        Total Gula Rencana
                                    </p>
                                    <p className="mt-1 text-xl font-extrabold text-emerald-700">
                                        {mealPlan.summary?.total_gula_gram} g (~
                                        {mealPlan.summary?.total_gula_sdt} sdt)
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                        Batas: {mealPlan.target?.batas_gula_gram} g/hari
                                    </p>
                                </div>
                                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">
                                        Total Protein
                                    </p>
                                    <p className="mt-1 text-xl font-extrabold text-blue-800">
                                        {mealPlan.summary?.total_protein_gram} g
                                    </p>
                                </div>
                                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                                    <p className="text-xs font-semibold text-slate-500">
                                        Estimasi Biaya 1 Hari
                                    </p>
                                    <p className="mt-1 text-xl font-extrabold text-slate-900">
                                        {formatRupiah(mealPlan.summary?.total_estimasi_harga || 0)}
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                {Object.entries(SLOT_META).map(([slotKey, meta]) => {
                                    const menu = mealPlan.plan?.[slotKey];
                                    return (
                                        <div
                                            key={slotKey}
                                            className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold text-blue-800">
                                                        {meta.label}
                                                    </span>
                                                    {menu && (
                                                        <SugarGradeBadge grade={menu.sugar_grade} />
                                                    )}
                                                </div>

                                                {menu ? (
                                                    <>
                                                        <h3 className="mt-3 text-base font-extrabold text-slate-900">
                                                            {menu.nama_menu}
                                                        </h3>
                                                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                            {menu.deskripsi}
                                                        </p>
                                                        <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-slate-700">
                                                            <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                                                                {menu.kalori_kkal} kkal
                                                            </span>
                                                            <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                                                                {menu.gula_gram}g gula (
                                                                {menu.gula_sdt} sdt)
                                                            </span>
                                                            <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                                                                {menu.protein_gram}g protein
                                                            </span>
                                                            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-blue-800">
                                                                {formatRupiah(menu.estimasi_harga)}
                                                            </span>
                                                        </div>
                                                        <p className="mt-2 text-[11px] text-slate-400">
                                                            Sumber: {menu.sumber_gizi}
                                                        </p>
                                                    </>
                                                ) : (
                                                    <p className="mt-3 text-xs text-slate-500">
                                                        Belum ada menu untuk slot ini.
                                                    </p>
                                                )}
                                            </div>

                                            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                                                <button
                                                    type="button"
                                                    onClick={() => handleShuffleSlot(slotKey)}
                                                    disabled={shufflingSlot === slotKey}
                                                    className="inline-flex min-h-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                                                >
                                                    {shufflingSlot === slotKey
                                                        ? 'Mengacak...'
                                                        : '↻ Ganti Menu'}
                                                </button>
                                                {menu && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleLogPlanSlot(slotKey, menu)
                                                        }
                                                        disabled={loggingSlot === slotKey}
                                                        className="inline-flex min-h-9 items-center justify-center rounded-xl bg-blue-700 px-3.5 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                                                    >
                                                        {loggingSlot === slotKey
                                                            ? 'Menyimpan...'
                                                            : '+ Catat ke Log'}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </section>
            )}

            {/* =============================================================== */}
            {/* TAB 4: CEK LABEL GULA KEMASAN (NUTRI-GRADE A-D) */}
            {/* =============================================================== */}
            {activeTab === 'label' && (
                <section className="grid gap-6 lg:grid-cols-12">
                    <form
                        onSubmit={handleCheckLabel}
                        className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5"
                    >
                        <div>
                            <h2 className="text-lg font-extrabold text-slate-900">
                                Cek Label Gula Kemasan (Anti Jebakan Sajian)
                            </h2>
                            <p className="mt-1 text-xs text-slate-600">
                                Masukkan angka dari tabel Informasi Nilai Gizi di belakang botol atau
                                bungkus makanan.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {LABEL_PRESETS.map((preset) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() =>
                                        setLabelForm({
                                            nama_produk: preset.nama_produk,
                                            gula_per_sajian_gram: preset.gula_per_sajian_gram,
                                            jumlah_sajian: preset.jumlah_sajian,
                                            kalori_per_sajian: preset.kalori_per_sajian,
                                        })
                                    }
                                    className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-800 hover:bg-blue-100"
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700">
                                Nama Produk
                            </label>
                            <input
                                type="text"
                                value={labelForm.nama_produk}
                                onChange={(e) =>
                                    setLabelForm((p) => ({ ...p, nama_produk: e.target.value }))
                                }
                                placeholder="Contoh: Teh Botol 500ml"
                                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-700">
                                    Gula per Sajian (gram)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    required
                                    value={labelForm.gula_per_sajian_gram}
                                    onChange={(e) =>
                                        setLabelForm((p) => ({
                                            ...p,
                                            gula_per_sajian_gram: e.target.value,
                                        }))
                                    }
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold focus:border-blue-600 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700">
                                    Jumlah Sajian / Kemasan
                                </label>
                                <input
                                    type="number"
                                    min="0.1"
                                    step="0.1"
                                    required
                                    value={labelForm.jumlah_sajian}
                                    onChange={(e) =>
                                        setLabelForm((p) => ({
                                            ...p,
                                            jumlah_sajian: e.target.value,
                                        }))
                                    }
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold focus:border-blue-600 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700">
                                Kalori per Sajian (kkal, opsional)
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={labelForm.kalori_per_sajian}
                                onChange={(e) =>
                                    setLabelForm((p) => ({
                                        ...p,
                                        kalori_per_sajian: e.target.value,
                                    }))
                                }
                                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                            />
                        </div>

                        {labelError && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                                {labelError}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={labelLoading}
                            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-blue-700 px-4 text-sm font-bold text-white shadow-xs transition hover:bg-blue-800 disabled:opacity-60"
                        >
                            {labelLoading ? 'Menghitung...' : 'Hitung Total Gula & Grade A–D'}
                        </button>
                    </form>

                    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
                        {!labelResult ? (
                            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-2xl">
                                    🏷️
                                </span>
                                <h3 className="mt-4 text-base font-extrabold text-slate-900">
                                    Cek Grade Gula Minumanmu dalam 5 Detik
                                </h3>
                                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
                                    Banyak minuman kemasan tampak rendah gula karena hanya menulis
                                    takaran per 1 sajian, padahal 1 botol berisi 2–3 sajian. Klik
                                    contoh cepat di kiri atau masukkan angkanya.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500">
                                            Hasil Pemeriksaan 1 Kemasan Penuh
                                        </p>
                                        <h3 className="text-xl font-extrabold text-slate-900">
                                            {labelResult.nama_produk}
                                        </h3>
                                    </div>
                                    <SugarGradeBadge
                                        grade={labelResult.sugar_grade}
                                        showLabel
                                        size="lg"
                                    />
                                </div>

                                {labelResult.peringatan_sajian && (
                                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-bold text-rose-900">
                                        ⚠️ {labelResult.peringatan_sajian}
                                    </div>
                                )}

                                <div className="grid grid-cols-3 gap-3">
                                    <div className="rounded-2xl bg-slate-50 p-4">
                                        <p className="text-[11px] font-semibold text-slate-500">
                                            Total Gula
                                        </p>
                                        <p className="mt-1 text-2xl font-extrabold text-slate-900">
                                            {labelResult.total_gula_gram} g
                                        </p>
                                    </div>
                                    <div className="rounded-2xl bg-blue-50 p-4">
                                        <p className="text-[11px] font-semibold text-blue-700">
                                            Setara Sendok Teh
                                        </p>
                                        <p className="mt-1 text-2xl font-extrabold text-blue-900">
                                            {labelResult.total_gula_sdt} sdt
                                        </p>
                                    </div>
                                    <div className="rounded-2xl bg-slate-50 p-4">
                                        <p className="text-[11px] font-semibold text-slate-500">
                                            Total Kalori
                                        </p>
                                        <p className="mt-1 text-2xl font-extrabold text-slate-900">
                                            {labelResult.total_kalori_kkal} kkal
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
                                    <div>
                                        <div className="flex justify-between text-xs font-bold text-slate-700">
                                            <span>Terhadap Batas Optimal WHO (25 g)</span>
                                            <span>{labelResult.persen_batas_who_25g}%</span>
                                        </div>
                                        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className={`h-full rounded-full ${
                                                    labelResult.persen_batas_who_25g >= 100
                                                        ? 'bg-rose-500'
                                                        : labelResult.persen_batas_who_25g >= 60
                                                          ? 'bg-amber-500'
                                                          : 'bg-emerald-500'
                                                }`}
                                                style={{
                                                    width: `${Math.min(100, labelResult.persen_batas_who_25g)}%`,
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex justify-between text-xs font-bold text-slate-700">
                                            <span>Terhadap Batas Maks Nasional Kemenkes (50 g)</span>
                                            <span>{labelResult.persen_batas_kemenkes_50g}%</span>
                                        </div>
                                        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-blue-600"
                                                style={{
                                                    width: `${Math.min(100, labelResult.persen_batas_kemenkes_50g)}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-xs leading-relaxed text-blue-950">
                                    <strong>Rekomendasi:</strong> {labelResult.rekomendasi_edukatif}
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                    <span className="text-[11px] text-slate-500">
                                        {labelResult.sumber_referensi}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleLogLabelResult}
                                        disabled={loggingLabel}
                                        className="inline-flex min-h-10 items-center justify-center rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
                                    >
                                        {loggingLabel ? 'Menyimpan...' : '+ Catat ke Log Hari Ini'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            )}

            <ScientificSourcesModal open={sourcesOpen} onClose={() => setSourcesOpen(false)} />
        </div>
    );
}
