const GRADE_STYLES = {
    A: 'border-emerald-200 bg-emerald-100 text-emerald-900',
    B: 'border-blue-200 bg-blue-100 text-blue-900',
    C: 'border-amber-200 bg-amber-100 text-amber-900',
    D: 'border-rose-200 bg-rose-100 text-rose-900',
};

const GRADE_LABELS = {
    A: 'Sangat Aman',
    B: 'Rendah Gula',
    C: 'Gula Sedang',
    D: 'Tinggi Gula',
};

export function resolveSugarGrade(gulaGram) {
    const g = Number(gulaGram || 0);
    if (g <= 1) return 'A';
    if (g <= 5) return 'B';
    if (g <= 15) return 'C';
    return 'D';
}

export default function SugarGradeBadge({ grade, gulaGram, showLabel = false, size = 'sm' }) {
    const resolved = grade || resolveSugarGrade(gulaGram);
    const style = GRADE_STYLES[resolved] || GRADE_STYLES.B;
    const sizeClass =
        size === 'lg'
            ? 'px-3.5 py-1.5 text-sm font-extrabold'
            : 'px-2.5 py-0.5 text-[11px] font-extrabold';

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border ${style} ${sizeClass}`}
        >
            <span>Grade {resolved}</span>
            {showLabel && <span className="font-semibold opacity-85">• {GRADE_LABELS[resolved]}</span>}
        </span>
    );
}
