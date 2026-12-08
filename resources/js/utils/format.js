export function formatRupiah(amount) {
    const value = Number(amount ?? 0);
    if (value === 0) {
        return 'Rp0 (Stok Kos)';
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
