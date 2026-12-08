const STORAGE_KEY = 'sehatyuk_pantry_state_v1';

const DEFAULT_PANTRY_STATE = {
    bahan_tersedia: ['beras', 'telur', 'tempe', 'sayur_hijau', 'bawang', 'kecap'],
    alat_masak: ['rice_cooker', 'teko_listrik'],
    sisa_anggaran: 25000,
};

export function loadPantryState() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return { ...DEFAULT_PANTRY_STATE };
        }

        const parsed = JSON.parse(raw);
        return {
            bahan_tersedia: Array.isArray(parsed.bahan_tersedia)
                ? parsed.bahan_tersedia
                : [...DEFAULT_PANTRY_STATE.bahan_tersedia],
            alat_masak: Array.isArray(parsed.alat_masak)
                ? parsed.alat_masak
                : [...DEFAULT_PANTRY_STATE.alat_masak],
            sisa_anggaran:
                typeof parsed.sisa_anggaran === 'number'
                    ? parsed.sisa_anggaran
                    : DEFAULT_PANTRY_STATE.sisa_anggaran,
        };
    } catch {
        return { ...DEFAULT_PANTRY_STATE };
    }
}

export function savePantryState(state) {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Ignore storage quota errors in private browsing modes.
    }
}

export const BASIC_STOK_SLUGS = ['beras', 'telur', 'tempe', 'sayur_hijau', 'bawang', 'kecap'];
