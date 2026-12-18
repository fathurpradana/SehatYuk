import { useEffect } from 'react';
import { formatRupiah, sugarLevelMeta } from '../utils/format';
import SugarGradeBadge from './SugarGradeBadge';

export default function MenuDetailModal({ menu, slugLabelMap, onClose, onLogMenu }) {
    useEffect(() => {
        if (!menu) {
            return undefined;
        }

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [menu, onClose]);

    if (!menu) {
        return null;
    }

    const sugarMeta = sugarLevelMeta(menu.level_gula);

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-menu-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
            onClick={onClose}
        >
            <div
                className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-7"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${sugarMeta.badge}`}
                            >
                                <span className={`h-1.5 w-1.5 rounded-full ${sugarMeta.dot}`} />
                                {sugarMeta.label} ({menu.gula_gram}g / ~{menu.gula_sdt} sdt)
                            </span>
                            <SugarGradeBadge grade={menu.sugar_grade} gulaGram={menu.gula_gram} />
                            {menu.is_padang_local && (
                                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-900">
                                    Khas Padang
                                </span>
                            )}
                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                                {menu.kategori_penyajian === 'masak' ? 'Bikin Sendiri' : 'Beli Sehat'}
                            </span>
                        </div>
                        <h2 id="modal-menu-title" className="mt-3 text-xl font-extrabold text-slate-900">
                            {menu.nama_menu}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup detail menu"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
                    >
                        ✕
                    </button>
                </div>

                {/* Nutrition Strip */}
                <div className="mt-4 grid grid-cols-4 gap-2 rounded-2xl bg-slate-50 p-3.5 text-center">
                    <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Kalori</p>
                        <p className="mt-0.5 text-sm font-extrabold text-slate-900">{menu.kalori_kkal} kkal</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Gula</p>
                        <p className="mt-0.5 text-sm font-extrabold text-slate-900">{menu.gula_gram}g</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Protein</p>
                        <p className="mt-0.5 text-sm font-extrabold text-blue-700">{menu.protein_gram}g</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Estimasi</p>
                        <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                            {formatRupiah(menu.estimasi_harga)}
                        </p>
                    </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">{menu.deskripsi}</p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                            Alat Masak
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {(menu.alat_masak || []).map((slug) => (
                                <span
                                    key={slug}
                                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                                >
                                    {slugLabelMap[slug] || slug}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                            Bahan Utama
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {(menu.bahan_utama || []).map((slug) => {
                                const isMissing = (menu.bahan_kurang || []).includes(slug);
                                return (
                                    <span
                                        key={slug}
                                        className={
                                            isMissing
                                                ? 'rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900'
                                                : 'rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800'
                                        }
                                    >
                                        {slugLabelMap[slug] || slug}
                                        {isMissing ? ' (kurang)' : ''}
                                    </span>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {menu.cara_buat && (
                    <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
                        <h3 className="text-xs font-bold tracking-wider text-blue-800 uppercase">
                            {menu.kategori_penyajian === 'masak'
                                ? 'Cara Buat Sehat'
                                : 'Tips Pesan Rendah Gula'}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                            {menu.cara_buat}
                        </p>
                    </div>
                )}

                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                    <span className="font-bold text-slate-800">Sumber Referensi Gizi: </span>
                    {menu.sumber_gizi || 'TKPI Kemenkes RI'} • Acuan Batas Gula: Permenkes RI No.
                    30/2013 (G4-G1-L5) &amp; WHO (2015).
                </div>

                <div className="mt-6 flex flex-wrap justify-end gap-3">
                    {onLogMenu && (
                        <button
                            type="button"
                            onClick={() => {
                                onLogMenu(menu);
                                onClose();
                            }}
                            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700"
                        >
                            + Catat ke Asupan Hari Ini
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0d224f] px-5 text-sm font-semibold text-white hover:bg-[#15357a]"
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    );
}
