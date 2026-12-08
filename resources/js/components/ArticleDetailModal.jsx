import { useEffect } from 'react';

export default function ArticleDetailModal({ article, onClose }) {
    useEffect(() => {
        if (!article) {
            return undefined;
        }

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [article, onClose]);

    if (!article) {
        return null;
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-article-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
            onClick={onClose}
        >
            <div
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-7"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                            {article.kategori}
                        </span>
                        <h2
                            id="modal-article-title"
                            className="mt-3 text-xl leading-snug font-extrabold text-slate-900"
                        >
                            {article.judul}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup artikel"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                        ✕
                    </button>
                </div>

                <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-700">
                    {article.isi_konten.split('\n').map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                    ))}
                </div>

                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                        Sumber Referensi Resmi
                    </p>
                    <a
                        href={article.url_sumber}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
                    >
                        {article.sumber}
                        <span aria-hidden="true">↗</span>
                    </a>
                </div>

                <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950/90">
                    Informasi ini bersifat edukatif untuk membangun kebiasaan sehari-hari dan bukan
                    merupakan diagnosis medis atau pengganti konsultasi tenaga kesehatan.
                </p>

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
