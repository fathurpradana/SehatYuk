const API_BASE = '/api/v1';
const TOKEN_STORAGE_KEY = 'sehatyuk_auth_token_v1';

export function getAuthToken() {
    try {
        return window.localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
        return null;
    }
}

export function setAuthToken(token) {
    try {
        if (token) {
            window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
        } else {
            window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
    } catch {
        // Ignore storage errors in restricted environments.
    }
}

/**
 * Fetch JSON from the SehatYuk REST API with Sanctum Bearer token and structured error handling.
 *
 * @param {string} path
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
export async function apiRequest(path, options = {}) {
    const token = getAuthToken();
    const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
    };

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
        const message = payload?.message || `Permintaan gagal dengan status ${response.status}.`;
        const error = new Error(message);
        error.status = response.status;
        error.errors = payload?.errors || null;
        throw error;
    }

    return payload;
}

export function fetchHomeSummary(signal) {
    return apiRequest('/home-summary', { signal });
}

export function fetchMasterSlugs(signal) {
    return apiRequest('/references/slugs', { signal });
}

export function previewRecommendations(payload, signal) {
    return apiRequest('/recommendations/preview', {
        method: 'POST',
        body: JSON.stringify(payload),
        signal,
    });
}

export function fetchMenus(params = {}, signal) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
            query.set(key, String(value));
        }
    });

    const queryString = query.toString();
    return apiRequest(`/menus${queryString ? `?${queryString}` : ''}`, { signal });
}

export function fetchArticles(params = {}, signal) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
            query.set(key, String(value));
        }
    });

    const queryString = query.toString();
    return apiRequest(`/articles${queryString ? `?${queryString}` : ''}`, { signal });
}

export function fetchMyWeeklyTrend(signal) {
    return apiRequest('/trends/weekly', { signal });
}

export function registerAccount(payload) {
    return apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export function loginAccount(payload) {
    return apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export function fetchMe(signal) {
    return apiRequest('/auth/me', { signal });
}

export function logoutAccount() {
    return apiRequest('/auth/logout', { method: 'POST' });
}
