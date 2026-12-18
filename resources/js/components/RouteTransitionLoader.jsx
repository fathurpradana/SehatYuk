import { useLocation } from 'react-router-dom';

export default function RouteTransitionLoader() {
    const location = useLocation();
    const transitionKey = `${location.pathname}${location.search}`;

    return (
        <div
            key={transitionKey}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50"
        >
            {/* Top Progress Bar */}
            <div className="route-progress-bar h-1 w-full bg-gradient-to-r from-[#0d224f] via-[#2563eb] to-[#f59e0b]" />

            {/* Soft Translucent Backdrop + Centered Branded Loader Card */}
            <div className="route-overlay flex h-full w-full items-center justify-center bg-slate-900/10 px-4 backdrop-blur-[2px]">
                <div className="route-loader-card flex flex-col items-center rounded-3xl border border-blue-200/80 bg-white/95 px-8 py-6 text-center shadow-2xl shadow-blue-950/15 backdrop-blur-md">
                    <div className="relative flex h-16 w-16 items-center justify-center">
                        <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-blue-100 border-t-blue-600 border-r-amber-400" />
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0d224f] to-[#1d5bd6] text-xs font-extrabold tracking-tight text-white shadow-sm">
                            SY
                        </span>
                    </div>

                    <p className="mt-3.5 text-sm font-extrabold tracking-tight text-slate-900">
                        SehatYuk
                    </p>
                    <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <span>Memuat halaman</span>
                        <span className="inline-flex items-center gap-1" aria-hidden="true">
                            <span className="loader-dot-1 h-1.5 w-1.5 rounded-full bg-blue-600" />
                            <span className="loader-dot-2 h-1.5 w-1.5 rounded-full bg-blue-500" />
                            <span className="loader-dot-3 h-1.5 w-1.5 rounded-full bg-amber-500" />
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
