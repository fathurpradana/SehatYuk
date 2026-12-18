import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    calculateBodyMetrics,
    fetchMasterSlugs,
    fetchTodayDailyLog,
    updateUserProfile,
} from '../../api/client';
import BmiSpectrumBar from '../../components/BmiSpectrumBar';
import { useAuth } from '../../context/AuthContext';

export default function ProporsiTargetPage() {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();

    const [refs, setRefs] = useState(null);
    const [loadingRefs, setLoadingRefs] = useState(true);

    const [form, setForm] = useState(() => ({
        tinggi_badan_cm: user?.profile?.tinggi_badan_cm ?? 168,
        berat_badan_kg: user?.profile?.berat_badan_kg ?? 68,
        target_berat_kg: user?.profile?.target_berat_kg ?? 62,
        usia: user?.profile?.usia ?? 22,
        jenis_kelamin: user?.profile?.jenis_kelamin ?? 'pria',
        level_aktivitas: user?.profile?.level_aktivitas ?? 'sedang',
        tujuan_diet: user?.profile?.tujuan_diet ?? 'turun_bb',
        budget_harian_default: user?.profile?.budget_harian_default ?? 35000,
        alat_masak: user?.profile?.alat_masak?.length
            ? user.profile.alat_masak
            : ['rice_cooker', 'kompor', 'wajan'],
        bahan_tersedia: [],
    }));

    const [metrics, setMetrics] = useState(user?.body_metrics || null);
    const [calcStatus, setCalcStatus] = useState('idle');
    const [saving, setSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState('');
    const [saveError, setSaveError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        Promise.all([fetchMasterSlugs(controller.signal), fetchTodayDailyLog(controller.signal)])
            .then(([slugRes, logRes]) => {
                setRefs(slugRes.data);
                const todayIngredients = logRes.data?.daily_log?.bahan_tersedia || [];
                setForm((prev) => ({ ...prev, bahan_tersedia: todayIngredients }));
                setLoadingRefs(false);
            })
            .catch((error) => {
                if (error.name !== 'AbortError') {
                    setLoadingRefs(false);
                }
            });

        return () => controller.abort();
    }, []);

    useEffect(() => {
        const tb = Number(form.tinggi_badan_cm);
        const bb = Number(form.berat_badan_kg);
        const usia = Number(form.usia);

        if (tb < 100 || tb > 250 || bb < 25 || bb > 250 || usia < 12 || usia > 100) {
            return undefined;
        }

        const controller = new AbortController();
        const timer = window.setTimeout(() => {
            setCalcStatus('loading');
            calculateBodyMetrics(
                {
                    tinggi_badan_cm: tb,
                    berat_badan_kg: bb,
                    target_berat_kg: Number(form.target_berat_kg) || null,
                    usia,
                    jenis_kelamin: form.jenis_kelamin,
                    level_aktivitas: form.level_aktivitas,
                    tujuan_diet: form.tujuan_diet,
                },
                controller.signal
            )
                .then((res) => {
                    setMetrics(res.data);
                    setCalcStatus('success');
                })
                .catch(() => setCalcStatus('error'));
        }, 180);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [
        form.tinggi_badan_cm,
        form.berat_badan_kg,
        form.target_berat_kg,
        form.usia,
        form.jenis_kelamin,
        form.level_aktivitas,
        form.tujuan_diet,
    ]);

    const toggleTool = (slug) => {
        setForm((prev) => {
            if (slug === 'tanpa_alat') {
                return { ...prev, alat_masak: ['tanpa_alat'] };
            }
            const cleaned = prev.alat_masak.filter((item) => item !== 'tanpa_alat');
            const next = cleaned.includes(slug)
                ? cleaned.filter((item) => item !== slug)
                : [...cleaned, slug];
            return { ...prev, alat_masak: next.length ? next : ['tanpa_alat'] };
        });
    };

    const toggleIngredient = (slug) => {
        setForm((prev) => ({
            ...prev,
            bahan_tersedia: prev.bahan_tersedia.includes(slug)
                ? prev.bahan_tersedia.filter((item) => item !== slug)
                : [...prev.bahan_tersedia, slug],
        }));
    };

    const handleSave = async (redirectToMenu = false) => {
        setSaving(true);
        setSaveMessage('');
        setSaveError('');

        try {
            const budgetVal =
                form.budget_harian_default === '' || form.budget_harian_default === null
                    ? null
                    : Number(form.budget_harian_default);

            const response = await updateUserProfile({
                tinggi_badan_cm: Number(form.tinggi_badan_cm),
                berat_badan_kg: Number(form.berat_badan_kg),
                target_berat_kg: Number(form.target_berat_kg),
                usia: Number(form.usia),
                jenis_kelamin: form.jenis_kelamin,
                level_aktivitas: form.level_aktivitas,
                tujuan_diet: form.tujuan_diet,
                budget_harian_default: budgetVal,
                alat_masak: form.alat_masak,
                bahan_tersedia: form.bahan_tersedia,
            });

            setMetrics(response.data?.body_metrics || metrics);
            await refreshUser();
            setSaveMessage(response.message || 'Profil tubuh & target diet berhasil disimpan.');

            if (redirectToMenu) {
                navigate('/menu-diet');
            }
        } catch (error) {
            setSaveError(error.message || 'Gagal menyimpan profil tubuh.');
        } finally {
            setSaving(false);
        }
    };

    const dietGoals = refs?.diet_goals || [];
    const activityLevels = refs?.activity_levels || [];
    const toolsList = refs?.alat_masak || [];
    const ingredientsList = refs?.bahan_utama || [];

    return (
        <div className="space-y-6">
            <div>
                <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                    Kalkulator Antropometri &amp; Gizi Personal
                </span>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    Proporsi Tubuh Ideal &amp; Target Diet
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                    Fokus utama: tentukan target kalori, protein, dan batas sendok teh gula berdasarkan
                    tinggi &amp; berat badanmu.
                </p>
            </div>

            {saveMessage && (
                <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
                    ✓ {saveMessage}
                </div>
            )}

            {saveError && (
                <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900">
                    {saveError}
                </div>
            )}

            {/* PRIMARY ROW: BODY INPUTS (LEFT) + LIVE BMI SPECTRUM & TARGETS (RIGHT) */}
            <div className="grid gap-6 lg:grid-cols-12">
                <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7">
                    <h2 className="text-base font-bold text-slate-900">
                        1. Ukuran Tubuh, Aktivitas &amp; Tujuan Diet
                    </h2>

                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        <div>
                            <label htmlFor="tb-input" className="block text-xs font-bold text-slate-700">
                                Tinggi Badan (cm)
                            </label>
                            <input
                                id="tb-input"
                                type="number"
                                min="100"
                                max="250"
                                step="0.5"
                                value={form.tinggi_badan_cm}
                                onChange={(e) => setForm((p) => ({ ...p, tinggi_badan_cm: e.target.value }))}
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-bold focus:border-emerald-600 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label htmlFor="bb-input" className="block text-xs font-bold text-slate-700">
                                Berat Awal (kg)
                            </label>
                            <input
                                id="bb-input"
                                type="number"
                                min="25"
                                max="250"
                                step="0.5"
                                value={form.berat_badan_kg}
                                onChange={(e) => setForm((p) => ({ ...p, berat_badan_kg: e.target.value }))}
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-bold focus:border-emerald-600 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label htmlFor="bb-target-input" className="block text-xs font-bold text-slate-700">
                                Target BB (kg)
                            </label>
                            <input
                                id="bb-target-input"
                                type="number"
                                min="25"
                                max="250"
                                step="0.5"
                                value={form.target_berat_kg}
                                onChange={(e) => setForm((p) => ({ ...p, target_berat_kg: e.target.value }))}
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-bold focus:border-emerald-600 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        <div>
                            <label htmlFor="usia-input" className="block text-xs font-bold text-slate-700">
                                Usia (tahun)
                            </label>
                            <input
                                id="usia-input"
                                type="number"
                                min="12"
                                max="100"
                                value={form.usia}
                                onChange={(e) => setForm((p) => ({ ...p, usia: e.target.value }))}
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-bold focus:border-emerald-600 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label htmlFor="gender-select" className="block text-xs font-bold text-slate-700">
                                Jenis Kelamin
                            </label>
                            <select
                                id="gender-select"
                                value={form.jenis_kelamin}
                                onChange={(e) => setForm((p) => ({ ...p, jenis_kelamin: e.target.value }))}
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold focus:border-emerald-600 focus:outline-none"
                            >
                                <option value="pria">Pria</option>
                                <option value="wanita">Wanita</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="aktivitas-select" className="block text-xs font-bold text-slate-700">
                                Aktivitas Fisik
                            </label>
                            <select
                                id="aktivitas-select"
                                value={form.level_aktivitas}
                                onChange={(e) => setForm((p) => ({ ...p, level_aktivitas: e.target.value }))}
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold focus:border-emerald-600 focus:outline-none"
                            >
                                {(activityLevels.length
                                    ? activityLevels
                                    : [
                                          { slug: 'ringan', label: 'Ringan' },
                                          { slug: 'sedang', label: 'Sedang' },
                                          { slug: 'aktif', label: 'Aktif' },
                                      ]
                                ).map((act) => (
                                    <option key={act.slug} value={act.slug}>
                                        {act.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="mt-5">
                        <p className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                            Tujuan Diet
                        </p>
                        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                            {(dietGoals.length
                                ? dietGoals
                                : [
                                      { slug: 'turun_bb', label: 'Turun BB', description: 'Defisit & maks 25g gula' },
                                      { slug: 'jaga_bb', label: 'Jaga Ideal', description: 'Seimbang & maks 36g gula' },
                                      { slug: 'naik_bb', label: 'Naik BB Sehat', description: 'Surplus tinggi protein' },
                                  ]
                            ).map((goal) => {
                                const selected = form.tujuan_diet === goal.slug;
                                return (
                                    <button
                                        key={goal.slug}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() => setForm((p) => ({ ...p, tujuan_diet: goal.slug }))}
                                        className={[
                                            'flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all',
                                            selected
                                                ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600/20'
                                                : 'border-slate-200 bg-slate-50/40 hover:bg-white',
                                        ].join(' ')}
                                    >
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">
                                                {selected ? '✓ ' : ''}
                                                {goal.label}
                                            </p>
                                            <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                                                {goal.description}
                                            </p>
                                        </div>
                                        {metrics?.rekomendasi_tujuan === goal.slug && (
                                            <span className="mt-2 inline-flex w-fit rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                                Rekomendasi IMT
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* RIGHT: LIVE HEALTH ANALYSIS CARD */}
                <section className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#0d224f] via-[#123783] to-[#1d5bd6] p-6 text-white shadow-lg lg:col-span-5">
                    <div>
                        <span className="text-[11px] font-bold tracking-wider text-blue-200 uppercase">
                            Analisis Proporsi &amp; Target Gizi{' '}
                            {calcStatus === 'loading' ? '• Menghitung...' : ''}
                        </span>
                        <h2 className="mt-1.5 text-xl font-extrabold text-white">
                            {metrics?.kategori_imt ?? 'Lengkapi data tubuh'}
                        </h2>

                        <div className="mt-4 rounded-2xl bg-white p-4 text-slate-900">
                            <BmiSpectrumBar imt={metrics?.imt} />
                            {metrics && (
                                <p className="mt-2.5 text-xs text-slate-600">
                                    Rentang BB ideal untuk {form.tinggi_badan_cm} cm:{' '}
                                    <strong className="text-emerald-800">
                                        {metrics.rentang_bb_ideal.min_kg} – {metrics.rentang_bb_ideal.max_kg} kg
                                    </strong>
                                </p>
                            )}
                        </div>

                        {metrics && (
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <div className="rounded-2xl bg-white/12 p-3.5">
                                    <p className="text-[10px] font-bold text-blue-200 uppercase">Target Kalori</p>
                                    <p className="mt-0.5 text-xl font-extrabold">{metrics.target_kalori} kkal</p>
                                </div>
                                <div className="rounded-2xl bg-amber-400/20 p-3.5">
                                    <p className="text-[10px] font-bold text-amber-200 uppercase">Batas Gula Harian</p>
                                    <p className="mt-0.5 text-xl font-extrabold text-amber-300">
                                        {metrics.batas_gula_gram}g (~{metrics.batas_gula_sdt} sdt)
                                    </p>
                                </div>
                                <div className="rounded-2xl bg-white/12 p-3.5">
                                    <p className="text-[10px] font-bold text-blue-200 uppercase">Target Protein</p>
                                    <p className="mt-0.5 text-lg font-extrabold">{metrics.target_protein_gram} g/hari</p>
                                </div>
                                <div className="rounded-2xl bg-white/12 p-3.5">
                                    <p className="text-[10px] font-bold text-blue-200 uppercase">Target Air Putih</p>
                                    <p className="mt-0.5 text-lg font-extrabold">{metrics.target_air_ml} ml/hari</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-6 flex flex-col gap-2.5">
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSave(true)}
                            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-white px-5 text-sm font-bold text-[#0d224f] shadow-sm hover:bg-blue-50 disabled:opacity-60"
                        >
                            {saving ? 'Menyimpan...' : 'Simpan & Buka Rekomendasi Menu Diet →'}
                        </button>
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSave(false)}
                            className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-white/25 bg-white/10 text-xs font-semibold text-white hover:bg-white/20 disabled:opacity-60"
                        >
                            Simpan Perubahan Saja
                        </button>
                    </div>
                </section>
            </div>

            {/* SECONDARY PANEL: OPTIONAL KITCHEN TOOLS, INGREDIENTS & BUDGET PERSONALIZER */}
            <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                            2. Personalisasi Rekomendasi Menu (Opsional)
                        </span>
                        <h2 className="mt-0.5 text-base font-bold text-slate-900">
                            Alat Masak, Bahan Sehat di Rumah &amp; Batas Budget
                        </h2>
                    </div>
                    <p className="text-xs text-slate-500">
                        Membantu menyaring menu diet yang realistis dibuat sendiri atau dibeli.
                    </p>
                </div>

                {loadingRefs ? (
                    <div className="mt-4 h-36 animate-pulse rounded-2xl bg-slate-100" />
                ) : (
                    <div className="mt-5 grid gap-6 lg:grid-cols-12">
                        <div className="lg:col-span-4">
                            <p className="text-xs font-bold text-slate-700 uppercase">Alat Masak</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {toolsList.map((tool) => {
                                    const selected = form.alat_masak.includes(tool.slug);
                                    return (
                                        <button
                                            key={tool.slug}
                                            type="button"
                                            title={tool.description}
                                            onClick={() => toggleTool(tool.slug)}
                                            className={[
                                                'min-h-9 rounded-xl border px-3 text-xs font-semibold',
                                                selected
                                                    ? tool.slug === 'tanpa_alat'
                                                        ? 'border-amber-500 bg-amber-50 text-amber-900'
                                                        : 'border-blue-600 bg-blue-50 text-blue-800'
                                                    : 'border-slate-200 bg-slate-50 text-slate-600',
                                            ].join(' ')}
                                        >
                                            {selected ? '✓ ' : '+ '}
                                            {tool.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="lg:col-span-5">
                            <p className="text-xs font-bold text-slate-700 uppercase">
                                Bahan Sehat Tersedia Hari Ini
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {ingredientsList.map((item) => {
                                    const selected = form.bahan_tersedia.includes(item.slug);
                                    return (
                                        <button
                                            key={item.slug}
                                            type="button"
                                            onClick={() => toggleIngredient(item.slug)}
                                            className={[
                                                'min-h-9 rounded-xl border px-3 text-xs font-semibold',
                                                selected
                                                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                                                    : 'border-slate-200 bg-slate-50 text-slate-600',
                                            ].join(' ')}
                                        >
                                            {selected ? '✓ ' : '+ '}
                                            {item.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="lg:col-span-3">
                            <label htmlFor="budget-input" className="block text-xs font-bold text-slate-700 uppercase">
                                Budget Harian (Rp)
                            </label>
                            <input
                                id="budget-input"
                                type="number"
                                min="0"
                                step="5000"
                                placeholder="Tanpa batas"
                                value={form.budget_harian_default ?? ''}
                                onChange={(e) =>
                                    setForm((p) => ({ ...p, budget_harian_default: e.target.value }))
                                }
                                className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-bold focus:border-emerald-600 focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => setForm((p) => ({ ...p, budget_harian_default: '' }))}
                                className="mt-2 text-xs font-semibold text-blue-700 hover:underline"
                            >
                                Kosongkan (Tanpa batas harga)
                            </button>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}
