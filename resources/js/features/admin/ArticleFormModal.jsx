import { useState } from 'react';

function buildInitialArticleState(initialArticle) {
    if (!initialArticle) {
        return {
            judul: '',
            kategori: 'Anggaran Hemat',
            isi_konten: '',
            sumber: '',
            url_sumber: '',
            status: 'terbit',
        };
    }

    return {
        judul: initialArticle.judul || '',
        kategori: initialArticle.kategori || 'Anggaran Hemat',
        isi_konten: initialArticle.isi_konten || '',
        sumber: initialArticle.sumber || '',
        url_sumber: initialArticle.url_sumber || '',
        status: initialArticle.status || 'terbit',
    };
}

export default function ArticleFormModal({ initialArticle, onClose, onSubmit }) {
    const [form, setForm] = useState(() => buildInitialArticleState(initialArticle));
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setErrorMessage('');
        setFieldErrors({});

        try {
            await onSubmit(form);
            onClose();
        } catch (error) {
            setErrorMessage(error.message || 'Gagal menyimpan artikel.');
            setFieldErrors(error.errors || {});
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-admin-article-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
            onClick={onClose}
        >
            <div
                className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-7"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <span className="text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                            Manajemen Artikel • Wajib Sumber Referensi
                        </span>
                        <h2 id="modal-admin-article-title" className="mt-1 text-xl font-extrabold text-slate-900">
                            {initialArticle ? 'Ubah Artikel Edukasi' : 'Tambah Artikel Baru'}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup form artikel"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
                    >
                        ✕
                    </button>
                </div>

                <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950">
                    Pastikan isi artikel bersifat edukatif, suportif, bebas klaim diagnosis medis, dan
                    mencantumkan sumber referensi resmi yang valid.
                </p>

                {errorMessage && (
                    <div role="alert" className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                        {errorMessage}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    <div>
                        <label htmlFor="article-judul" className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                            Judul Artikel
                        </label>
                        <input
                            id="article-judul"
                            type="text"
                            required
                            value={form.judul}
                            onChange={(e) => setForm((p) => ({ ...p, judul: e.target.value }))}
                            className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                        />
                        {fieldErrors.judul && <p className="mt-1 text-xs text-rose-700">{fieldErrors.judul[0]}</p>}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="article-kategori" className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Kategori
                            </label>
                            <input
                                id="article-kategori"
                                type="text"
                                required
                                value={form.kategori}
                                onChange={(e) => setForm((p) => ({ ...p, kategori: e.target.value }))}
                                placeholder="Anggaran Hemat / Kebiasaan Sehat"
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                            />
                            {fieldErrors.kategori && <p className="mt-1 text-xs text-rose-700">{fieldErrors.kategori[0]}</p>}
                        </div>

                        <div>
                            <label htmlFor="article-status" className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Status Publikasi
                            </label>
                            <select
                                id="article-status"
                                value={form.status}
                                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none"
                            >
                                <option value="terbit">Terbit (Tampil Publik)</option>
                                <option value="arsip">Arsip (Disembunyikan)</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="article-sumber" className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Nama Sumber Referensi
                            </label>
                            <input
                                id="article-sumber"
                                type="text"
                                required
                                value={form.sumber}
                                onChange={(e) => setForm((p) => ({ ...p, sumber: e.target.value }))}
                                placeholder="Contoh: Kementerian Kesehatan RI"
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                            />
                            {fieldErrors.sumber && <p className="mt-1 text-xs text-rose-700">{fieldErrors.sumber[0]}</p>}
                        </div>

                        <div>
                            <label htmlFor="article-url" className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                URL Sumber Resmi
                            </label>
                            <input
                                id="article-url"
                                type="url"
                                required
                                value={form.url_sumber}
                                onChange={(e) => setForm((p) => ({ ...p, url_sumber: e.target.value }))}
                                placeholder="https://ayosehat.kemkes.go.id"
                                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                            />
                            {fieldErrors.url_sumber && <p className="mt-1 text-xs text-rose-700">{fieldErrors.url_sumber[0]}</p>}
                        </div>
                    </div>

                    <div>
                        <label htmlFor="article-konten" className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                            Isi Artikel Edukasi
                        </label>
                        <textarea
                            id="article-konten"
                            rows="5"
                            required
                            value={form.isi_konten}
                            onChange={(e) => setForm((p) => ({ ...p, isi_konten: e.target.value }))}
                            className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-blue-600 focus:outline-none"
                        />
                        {fieldErrors.isi_konten && <p className="mt-1 text-xs text-rose-700">{fieldErrors.isi_konten[0]}</p>}
                    </div>

                    <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {submitting ? 'Menyimpan...' : initialArticle ? 'Simpan Perubahan' : 'Terbitkan / Simpan'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
