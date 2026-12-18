export function formatRupiah(amount) {
    const value = Number(amount ?? 0);
    if (value === 0) {
        return 'Rp0 (Stok Rumah)';
    }

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

export function buildSlugLabelMap(masterSlugs) {
    const map = {};
    const groups = [
        ...(masterSlugs?.alat_masak || []),
        ...(masterSlugs?.bahan_utama || []),
    ];

    for (const item of groups) {
        map[item.slug] = item.label;
    }

    return map;
}

export function sugarLevelMeta(level) {
    if (level === 'rendah') {
        return {
            label: 'Rendah Gula',
            badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            dot: 'bg-emerald-500',
        };
    }

    if (level === 'sedang') {
        return {
            label: 'Gula Sedang',
            badge: 'bg-amber-50 text-amber-800 border-amber-200',
            dot: 'bg-amber-500',
        };
    }

    return {
        label: 'Tinggi Gula',
        badge: 'bg-rose-50 text-rose-700 border-rose-200',
        dot: 'bg-rose-500',
    };
}

export function dietGoalLabel(goal) {
    switch (goal) {
        case 'turun_bb':
            return 'Turun Berat Badan';
        case 'naik_bb':
            return 'Naik Berat Badan Sehat';
        default:
            return 'Jaga Berat Ideal';
    }
}
