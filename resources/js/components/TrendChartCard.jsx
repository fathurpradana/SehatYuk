import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

export default function TrendChartCard({ title, subtitle, badge, config }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !config) {
            return undefined;
        }

        const chart = new Chart(canvas, config);

        return () => {
            chart.destroy();
        };
    }, [config]);

    return (
        <article className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-base font-bold text-slate-900">{title}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
                </div>
                {badge && (
                    <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                        {badge}
                    </span>
                )}
            </div>

            <div className="mt-4 h-60 w-full">
                <canvas ref={canvasRef} />
            </div>
        </article>
    );
}
