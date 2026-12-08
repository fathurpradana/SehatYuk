import { Link } from 'react-router-dom';

export default function ComingSoonPage({ title, description, phaseLabel }) {
    return (
        <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
            <span className="inline-flex rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold tracking-wider text-blue-700 uppercase">
                {phaseLabel}
            </span>
            <h1 className="mt-4 text-2xl font-bold text-slate-900">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            <div className="mt-6 flex justify-center">
                <Link
                    to="/"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                    &larr; Kembali ke Beranda
                </Link>
            </div>
        </section>
    );
}
