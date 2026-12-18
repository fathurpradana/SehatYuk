import { useState } from 'react';

const DIET_GOAL_OPTIONS = [
    { slug: 'turun_bb', label: 'Turun BB' },
    { slug: 'jaga_bb', label: 'Jaga BB Ideal' },
    { slug: 'naik_bb', label: 'Naik BB Sehat' },
];

function buildInitialMenuState(initialMenu) {
    if (!initialMenu) {
        return {
            nama_menu: '',
            jenis: 'makanan',
            kategori_penyajian: 'masak',
            cocok_diet: ['turun_bb', 'jaga_bb'],
            kalori_kkal: 350,
            gula_gram: 2,
            protein_gram: 25,
            serat_gram: 4,
            estimasi_harga: 12000,
            alat_masak: ['rice_cooker'],
            bahan_utama: ['dada_ayam'],
            tag: '',
            deskripsi: '',
            cara_buat: '',
            status: 'aktif',
        };
    }

    return {
        nama_menu: initialMenu.nama_menu || '',
        jenis: initialMenu.jenis || 'makanan',
        kategori_penyajian: initialMenu.kategori_penyajian || 'masak',
        cocok_diet: Array.isArray(initialMenu.cocok_diet) ? initialMenu.cocok_diet : ['jaga_bb'],
        kalori_kkal: initialMenu.kalori_kkal ?? 0,
        gula_gram: initialMenu.gula_gram ?? 0,
        protein_gram: initialMenu.protein_gram ?? 0,
        serat_gram: initialMenu.serat_gram ?? 0,
        estimasi_harga: initialMenu.estimasi_harga ?? 0,
        alat_masak: Array.isArray(initialMenu.alat_masak) ? initialMenu.alat_masak : [],
        bahan_utama: Array.isArray(initialMenu.bahan_utama) ? initialMenu.bahan_utama : [],
        tag: initialMenu.tag || '',
        deskripsi: initialMenu.deskripsi || '',
        cara_buat: initialMenu.cara_buat || '',
        status: initialMenu.status || 'aktif',
    };
}

export default function MenuFormModal({ initialMenu, masterSlugs, onClose, onSubmit }) {
    const [form, setForm] = useState(() => buildInitialMenuState(initialMenu));
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});

    const toolsList = masterSlugs?.alat_masak || [];
    const ingredientsList = masterSlugs?.bahan_utama || [];

    const toggleArrayItem = (field, value) => {
        setForm((prev) => {
            const current = prev[field];
            const next = current.includes(value)
                ? current.filter((item) => item !== value)
                : [...current, value];
            return { ...prev, [field]: next };
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setErrorMessage('');
        setFieldErrors({});

        try {
            await onSubmit({
                ...form,
                kalori_kkal: Number(form.kalori_kkal),
                gula_gram: Number(form.gula_gram),
                protein_gram: Number(form.protein_gram),
                serat_gram: form.serat_gram === '' ? 0 : Number(form.serat_gram),
                estimasi_harga: Number(form.estimasi_harga),
                tag: form.tag.trim() || null,
                cara_buat: form.cara_buat.trim() || null,
            });
            onClose();
        } catch (error) {
            setErrorMessage(error.message || 'Gagal menyimpan data menu gizi.');
            setFieldErrors(error.errors || {});
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-admin-menu-title"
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
                            Manajemen Menu Diet &amp; Gizi • Master Slug Baku
                        </span>
                        <h2 id="modal-admin-menu-title" className="mt-1 text-xl font-extrabold text-slate-900">
                            {initialMenu ? 'Ubah Menu & Data Gizi' : 'Tambah Menu Diet Baru'}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup form menu"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
                    >
                        ✕
                    </button>
                </div>

                {errorMessage && (
                    <div role="alert" className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                        {errorMessage}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-slate-700 uppercase">Nama Menu</label>
                            <input
                                type="text"
                                required
                                value={form.nama_menu}
                                onChange={(e) => setForm((p) => ({ ...p, nama_menu: e.target.value }))}
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                            />
                            {fieldErrors.nama_menu && <p className="mt-1 text-xs text-rose-700">{fieldErrors.nama_menu[0]}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase">Jenis</label>
                            <select
                                value={form.jenis}
                                onChange={(e) => setForm((p) => ({ ...p, jenis: e.target.value }))}
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                            >
                                <option value="makanan">Makanan</option>
                                <option value="minuman">Minuman</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase">Penyajian</label>
                            <select
                                value={form.kategori_penyajian}
                                onChange={(e) => setForm((p) => ({ ...p, kategori_penyajian: e.target.value }))}
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                            >
                                <option value="masak">Bikin Sendiri (Tier 1 &amp; 2)</option>
                                <option value="beli_sehat">Beli Sehat di Luar (Tier 3)</option>
                            </select>
                        </div>
                    </div>

                    {/* Nutrition Inputs */}
                    <div className="grid gap-3 sm:grid-cols-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700">Kalori (kkal)</label>
                            <input
                                type="number"
                                min="0"
                                required
                                value={form.kalori_kkal}
                                onChange={(e) => setForm((p) => ({ ...p, kalori_kkal: e.target.value }))}
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700">Gula (gram)</label>
                            <input
                                type="number"
                                min="0"
                                step="0.5"
                                required
                                value={form.gula_gram}
                                onChange={(e) => setForm((p) => ({ ...p, gula_gram: e.target.value }))}
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700">Protein (g)</label>
                            <input
                                type="number"
                                min="0"
                                step="0.5"
                                required
                                value={form.protein_gram}
                                onChange={(e) => setForm((p) => ({ ...p, protein_gram: e.target.value }))}
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700">Serat (g, opsional)</label>
                            <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={form.serat_gram}
                                onChange={(e) => setForm((p) => ({ ...p, serat_gram: e.target.value }))}
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                            <label className="block text-xs font-bold text-slate-700">Estimasi Harga (Rp)</label>
                            <input
                                type="number"
                                min="0"
                                step="500"
                                required
                                value={form.estimasi_harga}
                                onChange={(e) => setForm((p) => ({ ...p, estimasi_harga: e.target.value }))}
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700">Tag (Opsional)</label>
                            <input
                                type="text"
                                value={form.tag}
                                onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value }))}
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700">Status</label>
                            <select
                                value={form.status}
                                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                            >
                                <option value="aktif">Aktif</option>
                                <option value="nonaktif">Nonaktif</option>
                            </select>
                        </div>
                    </div>

                    {/* Cocok Diet Chips */}
                    <div>
                        <p className="text-xs font-bold text-slate-700 uppercase">Cocok untuk Tujuan Diet</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {DIET_GOAL_OPTIONS.map((goal) => {
                                const selected = form.cocok_diet.includes(goal.slug);
                                return (
                                    <button
                                        key={goal.slug}
                                        type="button"
                                        onClick={() => toggleArrayItem('cocok_diet', goal.slug)}
                                        className={[
                                            'min-h-9 rounded-xl border px-3 text-xs font-semibold',
                                            selected
                                                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                                                : 'border-slate-200 bg-slate-50 text-slate-600',
                                        ].join(' ')}
                                    >
                                        {selected ? '✓ ' : '+ '}
                                        {goal.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Alat Masak Chips */}
                    <div>
                        <p className="text-xs font-bold text-slate-700 uppercase">Alat Masak (Master Slug)</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {toolsList.map((tool) => {
                                const selected = form.alat_masak.includes(tool.slug);
                                return (
                                    <button
                                        key={tool.slug}
                                        type="button"
                                        onClick={() => toggleArrayItem('alat_masak', tool.slug)}
                                        className={[
                                            'min-h-9 rounded-xl border px-3 text-xs font-semibold',
                                            selected
                                                ? 'border-blue-600 bg-blue-50 text-blue-800'
                                                : 'border-slate-200 bg-slate-50 text-slate-600',
                                        ].join(' ')}
                                    >
                                        {selected ? '✓ ' : '+ '}
                                        {tool.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Bahan Utama Chips */}
                    <div>
                        <p className="text-xs font-bold text-slate-700 uppercase">Bahan Utama (Master Slug)</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {ingredientsList.map((item) => {
                                const selected = form.bahan_utama.includes(item.slug);
                                return (
                                    <button
                                        key={item.slug}
                                        type="button"
                                        onClick={() => toggleArrayItem('bahan_utama', item.slug)}
                                        className={[
                                            'min-h-9 rounded-xl border px-3 text-xs font-semibold',
                                            selected
                                                ? 'border-amber-500 bg-amber-50 text-amber-900'
                                                : 'border-slate-200 bg-slate-50 text-slate-600',
                                        ].join(' ')}
                                    >
                                        {selected ? '✓ ' : '+ '}
                                        {item.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase">Deskripsi</label>
                        <textarea
                            rows="2"
                            required
                            value={form.deskripsi}
                            onChange={(e) => setForm((p) => ({ ...p, deskripsi: e.target.value }))}
                            className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase">Cara Buat / Tips Sehat</label>
                        <textarea
                            rows="2"
                            value={form.cara_buat}
                            onChange={(e) => setForm((p) => ({ ...p, cara_buat: e.target.value }))}
                            className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
                        />
                    </div>

                    <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="min-h-11 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {submitting ? 'Menyimpan...' : initialMenu ? 'Simpan Perubahan' : 'Tambah Menu'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
