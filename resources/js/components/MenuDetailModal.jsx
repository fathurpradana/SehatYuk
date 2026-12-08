import { useEffect } from 'react';
import { formatRupiah } from '../utils/format';

export default function MenuDetailModal({ menu, slugLabelMap, onClose }) {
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
                                className={
                                    menu.kategori === 'masak'
                                        ? 'rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700'
                                        : 'rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800'
                                }
                            >
                                {menu.kategori === 'masak' ? 'Masak di Kos' : 'Terpaksa Beli / Warteg'}
                            </span>
                            {menu.tag && (
                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                    {menu.tag}
                                </span>
                            )}
                        </div>
                        <h2 id="modal-menu-title" className="mt-3 text-xl font-extrabold text-slate-900">
                            {menu.nama_menu}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup detail menu"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                        ✕
                    </button>
                </div>

                <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-500">Estimasi Biaya</p>
                    <p className="mt-0.5 text-lg font-extrabold text-slate-900">
                        {formatRupiah(menu.estimasi_harga)}
                    </p>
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
                            {menu.kategori === 'masak' ? 'Cara Buat Ringkas' : 'Tips Pesan Hemat'}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                            {menu.cara_buat}
                        </p>
                    </div>
                )}

                <div className="mt-6 flex justify-end">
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
