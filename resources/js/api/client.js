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

function buildQuery(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
            query.set(key, String(value));
        }
    });
    const qs = query.toString();
    return qs ? `?${qs}` : '';
}

export async function apiRequest(path, options = {}) {
    const token = getAuthToken();
    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
    const headers = {
        Accept: 'application/json',
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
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

// References & Auth
export const fetchMasterSlugs = (signal) => apiRequest('/references/slugs', { signal });
export const registerAccount = (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
export const loginAccount = (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
export const fetchMe = (signal) => apiRequest('/auth/me', { signal });
export const logoutAccount = () => apiRequest('/auth/logout', { method: 'POST' });

// Home, Body Metrics & Profile
export const fetchHomeSummary = (signal) => apiRequest('/home-summary', { signal });
export const calculateBodyMetrics = (payload, signal) =>
    apiRequest('/body-metrics/calculate', {
        method: 'POST',
        body: JSON.stringify(payload),
        signal,
    });
export const updateUserProfile = (payload) =>
    apiRequest('/profile', { method: 'PUT', body: JSON.stringify(payload) });

// Daily Intake, Food Logs & Diet Recommendations
export const fetchTodayDailyLog = (signal) => apiRequest('/daily-logs/today', { signal });
export const updateTodayDailyLog = (payload) =>
    apiRequest('/daily-logs/today', { method: 'PUT', body: JSON.stringify(payload) });
export const createFoodLog = (payload) =>
    apiRequest('/food-logs', { method: 'POST', body: JSON.stringify(payload) });
export const deleteFoodLog = (id) => apiRequest(`/food-logs/${id}`, { method: 'DELETE' });
export const evaluateDietRecommendations = (payload, signal) =>
    apiRequest('/recommendations/diet', {
        method: 'POST',
        body: JSON.stringify(payload),
        signal,
    });

// Padang v4.0 Killer Features (AI Vision, Padang Swap, Auto Meal Plan, Sugar Label)
export const fetchPadangSwapMenus = (params = {}, signal) =>
    apiRequest(`/padang/swap-menus${buildQuery(params)}`, { signal });
export const checkSugarLabel = (payload) =>
    apiRequest('/sugar-label/check', { method: 'POST', body: JSON.stringify(payload) });
export const generateMealPlan = (payload) =>
    apiRequest('/meal-plan/generate', { method: 'POST', body: JSON.stringify(payload) });
export const analyzeMealPhoto = (formData) =>
    apiRequest('/vision/analyze-meal', { method: 'POST', body: formData });

// Catalog, Articles & Weekly Trends
export const fetchMenus = (params = {}, signal) =>
    apiRequest(`/menus${buildQuery(params)}`, { signal });
export const fetchArticles = (params = {}, signal) =>
    apiRequest(`/articles${buildQuery(params)}`, { signal });
export const fetchMyWeeklyTrend = (signal) => apiRequest('/trends/weekly', { signal });

// Admin CRUD
export const fetchAdminMenus = (params = {}, signal) =>
    apiRequest(`/admin/menus${buildQuery(params)}`, { signal });
export const createAdminMenu = (payload) =>
    apiRequest('/admin/menus', { method: 'POST', body: JSON.stringify(payload) });
export const updateAdminMenu = (id, payload) =>
    apiRequest(`/admin/menus/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const updateAdminMenuStatus = (id, status) =>
    apiRequest(`/admin/menus/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });

export const fetchAdminArticles = (params = {}, signal) =>
    apiRequest(`/admin/articles${buildQuery(params)}`, { signal });
export const createAdminArticle = (payload) =>
    apiRequest('/admin/articles', { method: 'POST', body: JSON.stringify(payload) });
export const updateAdminArticle = (id, payload) =>
    apiRequest(`/admin/articles/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const updateAdminArticleStatus = (id, status) =>
    apiRequest(`/admin/articles/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    });
