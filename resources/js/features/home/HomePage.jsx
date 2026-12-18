import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    createFoodLog,
    fetchHomeSummary,
    fetchTodayDailyLog,
    updateTodayDailyLog,
} from '../../api/client';
import BmiSpectrumBar from '../../components/BmiSpectrumBar';
import { useAuth } from '../../context/AuthContext';
import { dietGoalLabel, formatRupiah, sugarLevelMeta } from '../../utils/format';

const RADAR_STYLES = {
    rose: 'border-rose-200 bg-rose-50/85 text-rose-950',
    amber: 'border-amber-200 bg-amber-50/85 text-amber-950',
    info: 'border-teal-200 bg-teal-50/80 text-teal-950',
    neutral: 'border-slate-200 bg-slate-50 text-slate-800',
    success: 'border-emerald-200 bg-emerald-50/85 text-emerald-950',
};

function barColor(status) {
    if (status === 'melewati_batas') {
        return 'bg-rose-500';
    }
    if (status === 'mendekati_batas') {
        return 'bg-amber-500';
    }
    return 'bg-emerald-500';
}

export default function HomePage() {
    const { user } = useAuth();
    const [summary, setSummary] = useState(null);
    const [todayIntake, setTodayIntake] = useState(null);
    const [status, setStatus] = useState('loading');
    const [errorMessage, setErrorMessage] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    const [habitForm, setHabitForm] = useState({
        air_ml: 0,
        aktivitas_menit: 0,
        durasi_tidur: 7,
        berat_badan_hari_ini: '',
    });
    const [savingHabit, setSavingHabit] = useState(false);
    const [loggingMenuId, setLoggingMenuId] = useState(null);
    const [feedback, setFeedback] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        Promise.all([fetchHomeSummary(controller.signal), fetchTodayDailyLog(controller.signal)])
            .then(([homeRes, todayRes]) => {
                setSummary(homeRes.data);
                setTodayIntake(todayRes.data);
                const log = todayRes.data?.daily_log;
                if (log) {
                    setHabitForm({
                        air_ml: log.air_ml ?? 0,
                        aktivitas_menit: log.aktivitas_menit ?? 0,
                        durasi_tidur: log.durasi_tidur ?? 0,
                        berat_badan_hari_ini: log.berat_badan_hari_ini ?? '',
                    });
                }
                setStatus('success');
            })
            .catch((error) => {
                if (error.name !== 'AbortError') {
                    setErrorMessage(error.message || 'Gagal memuat dashboard kesehatan.');
                    setStatus('error');
                }
            });

        return () => controller.abort();
    }, [reloadKey]);

    const handleQuickWater = async (deltaMl) => {
        const nextAir = Math.max(0, Number(habitForm.air_ml || 0) + deltaMl);
        setHabitForm((prev) => ({ ...prev, air_ml: nextAir }));
        setSavingHabit(true);
        try {
            const res = await updateTodayDailyLog({ air_ml: nextAir });
            setTodayIntake(res.data);
            setFeedback(`Air putih tercatat ${nextAir} ml hari ini.`);
        } catch (error) {
            setFeedback(error.message || 'Gagal memperbarui catatan air.');
        } finally {
            setSavingHabit(false);
        }
    };

    const handleSaveHabits = async (event) => {
        event.preventDefault();
        setSavingHabit(true);
        setFeedback('');

        try {
            const res = await updateTodayDailyLog({
                air_ml: Number(habitForm.air_ml || 0),
                aktivitas_menit: Number(habitForm.aktivitas_menit || 0),
                durasi_tidur: Number(habitForm.durasi_tidur || 0),
                berat_badan_hari_ini:
                    habitForm.berat_badan_hari_ini === ''
                        ? null
                        : Number(habitForm.berat_badan_hari_ini),
            });
            setTodayIntake(res.data);
            setFeedback('Check-in kebiasaan sehat hari ini berhasil disimpan.');
        } catch (error) {
            setFeedback(error.message || 'Gagal menyimpan check-in.');
        } finally {
            setSavingHabit(false);
        }
    };

    const handleQuickLogMenu = async (menu) => {
        setLoggingMenuId(menu.id);
        setFeedback('');
        try {
            const res = await createFoodLog({
                menu_id: menu.id,
                waktu_makan: menu.jenis === 'minuman' ? 'minuman_camilan' : 'siang',
                porsi: 1,
            });
            setTodayIntake(res.data);
            setFeedback(`"${menu.nama_menu}" dicatat (+${menu.kalori_kkal} kkal, +${menu.gula_gram}g gula).`);
        } catch (error) {
            setFeedback(error.message || 'Gagal mencatat menu.');
        } finally {
            setLoggingMenuId(null);
        }
    };

    const profile = user?.profile;
    const metrics = user?.body_metrics;
    const gula = todayIntake?.gula;
    const kalori = todayIntake?.kalori;
    const radarCards = todayIntake?.radar_cards || [];
    const featuredMenus = summary?.featured_menus || [];
    const targetAir = metrics?.target_air_ml || profile?.target_air_ml || 2200;
    const airPercent = Math.min(100, Math.round((Number(habitForm.air_ml || 0) / targetAir) * 100));

    return (
        <div className="space-y-6 sm:space-y-8">
            {/* Personal Health Greeting Bar */}
            <section className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#0d224f] via-[#123783] to-[#1d5bd6] p-6 text-white shadow-lg sm:flex-row sm:items-center sm:p-7">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold tracking-wider text-blue-100 uppercase">
                            Dashboard Kesehatan Harian
                        </span>
                        {profile && (
                            <span className="inline-flex rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold text-amber-200">
                                Target: {dietGoalLabel(profile.tujuan_diet)}
                            </span>
                        )}
                    </div>
                    <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                        Halo, {user?.name || 'Sobat Sehat'}
                    </h1>
                    <p className="mt-1 text-sm text-blue-100">
                        Pantau sendok teh gula, kuota kalori diet, proporsi IMT, dan kebiasaan sehatmu
                        hari ini di satu layar.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                    <Link
                        to="/padang-ai?tab=vision"
                        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-4 text-sm font-bold text-[#0d224f] shadow-sm hover:bg-blue-50"
                    >
                        📷 Snap &amp; Cek Gizi
                    </Link>
                    <Link
                        to="/menu-diet"
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20"
                    >
                        + Catat Makan &amp; Gula
                    </Link>
                    <Link
                        to="/proporsi-target"
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20"
                    >
                        Atur TB / BB
                    </Link>
                </div>
            </section>

            {/* Quick Strip: 4 Flagship SehatYuk Padang v4.0 Features */}
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    {
                        to: '/padang-ai?tab=vision',
                        tag: 'AI Vision',
                        title: 'Snap & Cek Gizi Foto',
                        desc: 'Foto piring atau label minuman → cek kalori, gula & Isi Piringku.',
                    },
                    {
                        to: '/padang-ai?tab=swap',
                        tag: 'Khas Padang',
                        title: 'Tukar Menu Padang',
                        desc: 'Cek gula Teh Talua/Rendang, setara jogging & tukar versi sehat.',
                    },
                    {
                        to: '/padang-ai?tab=mealplan',
                        tag: 'Otomatis',
                        title: 'Auto Meal Plan 1 Hari',
                        desc: 'Racik menu Pagi–Malam pas kalori & gula dalam 1 klik.',
                    },
                    {
                        to: '/padang-ai?tab=label',
                        tag: 'Grade A–D',
                        title: 'Cek Label Kemasan',
                        desc: 'Deteksi jebakan 2+ sajian & Grade Gula A–D secara instan.',
                    },
                ].map((card) => (
                    <Link
                        key={card.to}
                        to={card.to}
                        className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                    >
                        <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-blue-700 uppercase">
                            {card.tag}
                        </span>
                        <h2 className="mt-2 text-sm font-extrabold text-slate-900 group-hover:text-blue-700">
                            {card.title}
                        </h2>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{card.desc}</p>
                    </Link>
                ))}
            </section>

            {feedback && (
                <div
                    role="status"
                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
                >
                    <span>✓ {feedback}</span>
                    <button type="button" onClick={() => setFeedback('')} className="text-xs font-bold hover:underline">
                        Tutup
                    </button>
                </div>
            )}

            {status === 'loading' && (
                <div className="grid gap-5 lg:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-44 animate-pulse rounded-3xl border border-slate-200 bg-white" />
                    ))}
                </div>
            )}

            {status === 'error' && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
                    <p className="font-bold">{errorMessage}</p>
                    <button
                        type="button"
                        onClick={() => {
                            setStatus('loading');
                            setReloadKey((p) => p + 1);
                        }}
                        className="mt-3 rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white"
                    >
                        Muat Ulang Dashboard
                    </button>
                </div>
            )}

            {status === 'success' && (
                <>
                    {/* ROW 1: 3 PRIMARY HEALTH GAUGES (SUGAR, CALORIES, BMI SPECTRUM) */}
                    <section className="grid gap-5 lg:grid-cols-3">
                        {/* Card 1: Sugar Spoon Gauge */}
                        <article className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold tracking-wider text-amber-800 uppercase">
                                    Kontrol Gula Hari Ini
                                </span>
                                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                    {gula?.label || 'Aman'}
                                </span>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-extrabold text-slate-900">
                                    {gula?.total_gram ?? 0}g
                                </span>
                                <span className="text-sm font-semibold text-slate-500">
                                    / {gula?.batas_gram ?? 36}g
                                </span>
                            </div>
                            <p className="mt-1 text-xs font-semibold text-amber-700">
                                Setara ~{gula?.total_sdt ?? 0} dari {gula?.batas_sdt ?? 9} sendok teh gula
                            </p>
                            <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                <div
                                    style={{ width: `${Math.min(gula?.persen ?? 0, 100)}%` }}
                                    className={`h-full rounded-full transition-all ${barColor(gula?.status)}`}
                                />
                            </div>
                            <p className="mt-2.5 text-xs text-slate-500">
                                {gula && gula.sisa_gram >= 0
                                    ? `Sisa ruang aman gula hari ini: ${gula.sisa_gram} gram.`
                                    : `Melewati batas sebesar ${Math.abs(gula?.sisa_gram ?? 0)} gram.`}
                            </p>
                        </article>

                        {/* Card 2: Calorie & Protein Gauge */}
                        <article className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
                                    Kalori Diet Hari Ini
                                </span>
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                                    {kalori?.label || 'Aman'}
                                </span>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-extrabold text-slate-900">
                                    {kalori?.total_kkal ?? 0}
                                </span>
                                <span className="text-sm font-semibold text-slate-500">
                                    / {kalori?.target_kkal ?? 1900} kkal
                                </span>
                            </div>
                            <p className="mt-1 text-xs font-semibold text-emerald-700">
                                Target protein harian: {metrics?.target_protein_gram ?? 70} gram
                            </p>
                            <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                <div
                                    style={{ width: `${Math.min(kalori?.persen ?? 0, 100)}%` }}
                                    className={`h-full rounded-full transition-all ${barColor(kalori?.status)}`}
                                />
                            </div>
                            <p className="mt-2.5 text-xs text-slate-500">
                                {kalori && kalori.sisa_kkal >= 0
                                    ? `Sisa kuota energi hari ini: ${kalori.sisa_kkal} kkal.`
                                    : `Melewati target sebesar ${Math.abs(kalori?.sisa_kkal ?? 0)} kkal.`}
                            </p>
                        </article>

                        {/* Card 3: BMI Spectrum & Ideal Weight */}
                        <article className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold tracking-wider text-blue-700 uppercase">
                                    Proporsi Tubuh (IMT)
                                </span>
                                <Link
                                    to="/proporsi-target"
                                    className="text-xs font-bold text-blue-700 hover:underline"
                                >
                                    Ubah &rarr;
                                </Link>
                            </div>
                            <div className="mt-2 flex items-baseline justify-between">
                                <p className="text-base font-extrabold text-slate-900">
                                    {metrics?.kategori_imt || 'Belum dihitung'}
                                </p>
                                <span className="text-xs font-semibold text-slate-500">
                                    {profile?.berat_badan_kg ?? '-'} kg / {profile?.tinggi_badan_cm ?? '-'} cm
                                </span>
                            </div>
                            <div className="mt-2">
                                <BmiSpectrumBar imt={metrics?.imt} />
                            </div>
                            {metrics && (
                                <p className="mt-2.5 text-xs text-slate-600">
                                    Rentang BB ideal:{' '}
                                    <strong className="text-emerald-800">
                                        {metrics.rentang_bb_ideal.min_kg}–{metrics.rentang_bb_ideal.max_kg} kg
                                    </strong>{' '}
                                    • Targetmu: <strong>{profile?.target_berat_kg} kg</strong>
                                </p>
                            )}
                        </article>
                    </section>

                    {/* ROW 2: INTERACTIVE DAILY CHECK-IN + LIVE RADAR (WIB) */}
                    <section className="grid gap-6 lg:grid-cols-12">
                        {/* Quick Daily Habit Check-In */}
                        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Check-In Kebiasaan Pendukung Diet Hari Ini
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Catat air putih, olahraga, tidur, &amp; berat badan harian untuk grafik tren 7 hari.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    disabled={savingHabit}
                                    onClick={() => handleQuickWater(250)}
                                    className="min-h-10 rounded-xl bg-blue-50 px-3.5 text-xs font-bold text-blue-800 ring-1 ring-blue-200 hover:bg-blue-100 disabled:opacity-60"
                                >
                                    + 1 Gelas Air (250 ml)
                                </button>
                            </div>

                            {/* Water Bar */}
                            <div className="mt-4 rounded-2xl bg-slate-50 p-3.5">
                                <div className="flex items-center justify-between text-xs font-semibold">
                                    <span className="text-slate-700">Air Putih Hari Ini</span>
                                    <span className="text-blue-700">
                                        {habitForm.air_ml} / {targetAir} ml ({airPercent}%)
                                    </span>
                                </div>
                                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                                    <div
                                        style={{ width: `${airPercent}%` }}
                                        className="h-full rounded-full bg-blue-600 transition-all"
                                    />
                                </div>
                            </div>

                            <form onSubmit={handleSaveHabits} className="mt-4 grid gap-3 sm:grid-cols-4">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-600">
                                        BB Hari Ini (kg)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="25"
                                        max="250"
                                        value={habitForm.berat_badan_hari_ini}
                                        onChange={(e) =>
                                            setHabitForm((p) => ({ ...p, berat_badan_hari_ini: e.target.value }))
                                        }
                                        className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-600">
                                        Olahraga (menit)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="600"
                                        value={habitForm.aktivitas_menit}
                                        onChange={(e) =>
                                            setHabitForm((p) => ({ ...p, aktivitas_menit: e.target.value }))
                                        }
                                        className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-600">
                                        Tidur (jam)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        max="24"
                                        value={habitForm.durasi_tidur}
                                        onChange={(e) =>
                                            setHabitForm((p) => ({ ...p, durasi_tidur: e.target.value }))
                                        }
                                        className="mt-1 min-h-10 w-full rounded-xl border border-slate-300 px-3 text-sm font-bold"
                                    />
                                </div>
                                <div className="flex items-end">
                                    <button
                                        type="submit"
                                        disabled={savingHabit}
                                        className="min-h-10 w-full rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                                    >
                                        {savingHabit ? 'Menyimpan...' : 'Simpan Check-In'}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Radar Diet & Gula (WIB) */}
                        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
                            <div className="flex items-center justify-between gap-2">
                                <h2 className="text-base font-bold text-slate-900">
                                    Radar Diet &amp; Gula
                                </h2>
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                                    WIB (Asia/Jakarta)
                                </span>
                            </div>
                            <div className="mt-3.5 space-y-2.5">
                                {radarCards.map((card) => (
                                    <div
                                        key={card.code}
                                        className={`rounded-2xl border p-3.5 ${
                                            RADAR_STYLES[card.tone] || RADAR_STYLES.neutral
                                        }`}
                                    >
                                        <p className="text-xs font-bold">{card.title}</p>
                                        <p className="mt-0.5 text-xs leading-relaxed opacity-90">
                                            {card.message}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* ROW 3: QUICK LOW-SUGAR DIET RECOMMENDATIONS */}
                    <section className="space-y-4">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <span className="text-xs font-bold tracking-wider text-blue-700 uppercase">
                                    Pilihan Cepat Ramah Diet
                                </span>
                                <h2 className="mt-0.5 text-xl font-bold text-slate-900">
                                    Menu Rendah Gula &amp; Tinggi Protein
                                </h2>
                            </div>
                            <Link
                                to="/menu-diet"
                                className="text-sm font-bold text-blue-700 hover:underline"
                            >
                                Lihat Rekomendasi 3-Tier Lengkap &rarr;
                            </Link>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            {featuredMenus.map((menu) => {
                                const sm = sugarLevelMeta(menu.level_gula);
                                return (
                                    <article
                                        key={menu.id}
                                        className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between gap-2">
                                                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${sm.badge}`}>
                                                    <span className={`h-1.5 w-1.5 rounded-full ${sm.dot}`} />
                                                    {sm.label}
                                                </span>
                                                <span className="text-xs font-semibold text-slate-500">
                                                    {formatRupiah(menu.estimasi_harga)}
                                                </span>
                                            </div>
                                            <h3 className="mt-3 text-base font-bold text-slate-900">
                                                {menu.nama_menu}
                                            </h3>
                                            <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center">
                                                <div>
                                                    <p className="text-[10px] font-semibold text-slate-500 uppercase">Kalori</p>
                                                    <p className="text-xs font-extrabold text-slate-900">{menu.kalori_kkal} kkal</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-semibold text-slate-500 uppercase">Gula</p>
                                                    <p className="text-xs font-extrabold text-amber-700">
                                                        {menu.gula_gram}g ({menu.gula_sdt} sdt)
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-semibold text-slate-500 uppercase">Protein</p>
                                                    <p className="text-xs font-extrabold text-emerald-700">{menu.protein_gram}g</p>
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            disabled={loggingMenuId === menu.id}
                                            onClick={() => handleQuickLogMenu(menu)}
                                            className="mt-4 min-h-10 w-full rounded-xl bg-blue-600 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                                        >
                                            {loggingMenuId === menu.id ? 'Mencatat...' : '+ Catat ke Asupan Hari Ini'}
                                        </button>
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}
