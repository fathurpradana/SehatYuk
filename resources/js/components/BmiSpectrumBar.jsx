export default function BmiSpectrumBar({ imt }) {
    const value = Number(imt || 0);
    // Map BMI 14..34 onto 0%..100%
    const clamped = Math.max(14, Math.min(34, value));
    const positionPercent = ((clamped - 14) / (34 - 14)) * 100;

    return (
        <div className="space-y-1.5">
            <div className="relative pt-4">
                {value > 0 && (
                    <div
                        style={{ left: `${positionPercent}%` }}
                        className="absolute top-0 -translate-x-1/2 transition-all duration-300"
                    >
                        <span className="inline-flex rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                            {value}
                        </span>
                    </div>
                )}
                <div className="grid h-2.5 w-full grid-cols-12 overflow-hidden rounded-full bg-slate-100">
                    <div className="col-span-3 bg-sky-400" title="Kurang (< 18,5)" />
                    <div className="col-span-4 bg-emerald-500" title="Normal / Ideal (18,5 – 25,0)" />
                    <div className="col-span-2 bg-amber-400" title="Gemuk Ringan (25,1 – 27,0)" />
                    <div className="col-span-3 bg-rose-500" title="Gemuk Berat (> 27,0)" />
                </div>
            </div>
            <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                <span>Kurang</span>
                <span className="text-emerald-700">Ideal (18,5–25)</span>
                <span>Berlebih</span>
            </div>
        </div>
    );
}
