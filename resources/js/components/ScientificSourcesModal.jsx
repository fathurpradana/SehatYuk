import { useEffect, useState } from 'react';
import { fetchMasterSlugs } from '../api/client';
import SugarGradeBadge from './SugarGradeBadge';

export default function ScientificSourcesModal({ open, onClose }) {
    const [sources, setSources] = useState([]);
    const [grades, setGrades] = useState([]);
    const [region, setRegion] = useState('Kota Padang, Sumatera Barat');

    useEffect(() => {
        if (!open) return undefined;
        const controller = new AbortController();

        fetchMasterSlugs(controller.signal)
            .then((res) => {
                setSources(res.data?.scientific_sources || []);
                setGrades(res.data?.sugar_grades || []);
                if (res.data?.region) {
                    setRegion(res.data.region);
                }
            })
            .catch(() => {});

        return () => controller.abort();
    }, [open]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="scientific-sources-title"
        >
            <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
                <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-gradient-to-r from-[#0d224f] to-[#1d5bd6] px-6 py-5 text-white">
                    <div>
                        <span className="inline-flex rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold tracking-wider text-blue-100 uppercase">
                            Transparansi Ilmiah • {region}
                        </span>
                        <h2 id="scientific-sources-title" className="mt-2 text-lg font-extrabold">
                            Sumber Referensi Resmi Diet &amp; Gizi SehatYuk
                        </h2>
                        <p className="mt-1 text-xs text-blue-100">
                            Seluruh angka kalori, batas gula, IMT, dan proporsi piring mengacu pada
                            pedoman resmi Kemenkes RI, WHO, dan literatur gizi tervalidasi.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
                        aria-label="Tutup modal referensi"
                    >
                        ✕
                    </button>
                </div>

                <div className="space-y-5 p-6">
                    <div className="space-y-3">
                        {sources.map((src) => (
                            <div
                                key={src.code}
                                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-extrabold text-blue-800">
                                        {src.code}
                                    </span>
                                    <span className="text-xs font-semibold text-slate-500">
                                        {src.organization}
                                    </span>
                                </div>
                                <h3 className="mt-2 text-sm font-bold text-slate-900">{src.title}</h3>
                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                    {src.usage}
                                </p>
                                {src.url && (
                                    <a
                                        href={src.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-2 inline-flex text-xs font-bold text-blue-700 hover:underline"
                                    >
                                        Buka rujukan resmi ↗
                                    </a>
                                )}
                            </div>
                        ))}
                    </div>

                    {grades.length > 0 && (
                        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
                            <p className="text-xs font-extrabold tracking-wider text-blue-900 uppercase">
                                Skala Nutri-Grade Gula SehatYuk (A – D)
                            </p>
                            <div className="mt-3 grid gap-2 sm:grid-cols-2">
                                {grades.map((g) => (
                                    <div
                                        key={g.grade}
                                        className="flex items-center justify-between rounded-xl border border-white bg-white px-3 py-2 text-xs shadow-2xs"
                                    >
                                        <SugarGradeBadge grade={g.grade} />
                                        <span className="font-semibold text-slate-700">
                                            {g.max_gram !== null
                                                ? `≤ ${g.max_gram} g gula`
                                                : '> 15 g gula'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
                        <strong>Catatan Non-Diagnostik:</strong> SehatYuk Padang adalah aplikasi
                        edukasi dan pemantauan gizi mandiri, bukan alat diagnosis medis klinis atau
                        pengganti konsultasi dokter/ahli gizi berlisensi.
                    </div>
                </div>
            </div>
        </div>
    );
}
