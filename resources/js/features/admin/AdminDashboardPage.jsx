import { useEffect, useMemo, useState } from 'react';
import {
    createAdminArticle,
    createAdminMenu,
    fetchAdminArticles,
    fetchAdminMenus,
    fetchMasterSlugs,
    updateAdminArticle,
    updateAdminArticleStatus,
    updateAdminMenu,
    updateAdminMenuStatus,
} from '../../api/client';
import { buildSlugLabelMap, formatRupiah, sugarLevelMeta } from '../../utils/format';
import ArticleFormModal from './ArticleFormModal';
import MenuFormModal from './MenuFormModal';

export default function AdminDashboardPage() {
    const [activeTab, setActiveTab] = useState('menus');
    const [masterSlugs, setMasterSlugs] = useState(null);
    const [feedback, setFeedback] = useState('');

    // Menus state
    const [menuFilters, setMenuFilters] = useState({ search: '', status: '' });
    const [menusData, setMenusData] = useState({ stats: null, menus: [] });
    const [menuStatus, setMenuStatus] = useState('loading');
    const [menuError, setMenuError] = useState('');
    const [menuReloadKey, setMenuReloadKey] = useState(0);
    const [menuModalOpen, setMenuModalOpen] = useState(false);
    const [editingMenu, setEditingMenu] = useState(null);

    // Articles state
    const [articleFilters, setArticleFilters] = useState({ search: '', status: '' });
    const [articlesData, setArticlesData] = useState({ stats: null, articles: [] });
    const [articleStatus, setArticleStatus] = useState('loading');
    const [articleError, setArticleError] = useState('');
    const [articleReloadKey, setArticleReloadKey] = useState(0);
    const [articleModalOpen, setArticleModalOpen] = useState(false);
    const [editingArticle, setEditingArticle] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        fetchMasterSlugs(controller.signal)
            .then((res) => setMasterSlugs(res.data))
            .catch(() => {});

        return () => controller.abort();
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        fetchAdminMenus(menuFilters, controller.signal)
            .then((res) => {
                setMenusData(res.data || { stats: null, menus: [] });
                setMenuStatus('success');
                setMenuError('');
            })
            .catch((error) => {
                if (error.name === 'AbortError') {
                    return;
                }
                setMenuError(error.message || 'Gagal memuat daftar menu admin.');
                setMenuStatus('error');
            });

        return () => controller.abort();
    }, [menuFilters, menuReloadKey]);

    useEffect(() => {
        const controller = new AbortController();

        fetchAdminArticles(articleFilters, controller.signal)
            .then((res) => {
                setArticlesData(res.data || { stats: null, articles: [] });
                setArticleStatus('success');
                setArticleError('');
            })
            .catch((error) => {
                if (error.name === 'AbortError') {
                    return;
                }
                setArticleError(error.message || 'Gagal memuat daftar artikel admin.');
                setArticleStatus('error');
            });

        return () => controller.abort();
    }, [articleFilters, articleReloadKey]);

    const slugLabelMap = useMemo(() => buildSlugLabelMap(masterSlugs), [masterSlugs]);

    const handleSaveMenu = async (payload) => {
        const response = editingMenu
            ? await updateAdminMenu(editingMenu.id, payload)
            : await createAdminMenu(payload);
        setFeedback(response.message || 'Data menu tersimpan.');
        setMenuStatus('loading');
        setMenuReloadKey((prev) => prev + 1);
    };

    const handleToggleMenuStatus = async (menu) => {
        const nextStatus = menu.status === 'aktif' ? 'nonaktif' : 'aktif';
        const response = await updateAdminMenuStatus(menu.id, nextStatus);
        setFeedback(response.message || 'Status menu diperbarui.');
        setMenuStatus('loading');
        setMenuReloadKey((prev) => prev + 1);
    };

    const handleSaveArticle = async (payload) => {
        const response = editingArticle
            ? await updateAdminArticle(editingArticle.id, payload)
            : await createAdminArticle(payload);
        setFeedback(response.message || 'Artikel tersimpan.');
        setArticleStatus('loading');
        setArticleReloadKey((prev) => prev + 1);
    };

    const handleToggleArticleStatus = async (article) => {
        const nextStatus = article.status === 'terbit' ? 'arsip' : 'terbit';
        const response = await updateAdminArticleStatus(article.id, nextStatus);
        setFeedback(response.message || 'Status artikel diperbarui.');
        setArticleStatus('loading');
        setArticleReloadKey((prev) => prev + 1);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                        Panel Administrator • FR-11 &amp; FR-12
                    </span>
                    <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        Manajemen Katalog Menu &amp; Artikel
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Kelola katalog menu berbasis master slug baku dan artikel edukasi bersumber
                        resmi. Catatan pribadi pengguna tidak dapat diakses atau diubah dari panel ini.
                    </p>
                </div>

                <div role="tablist" className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-2xs">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'menus'}
                        onClick={() => setActiveTab('menus')}
                        className={[
                            'min-h-10 rounded-xl px-4 text-sm font-semibold transition-colors',
                            activeTab === 'menus'
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-600 hover:text-slate-900',
                        ].join(' ')}
                    >
                        Manajemen Menu ({menusData.stats?.total ?? 0})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'articles'}
                        onClick={() => setActiveTab('articles')}
                        className={[
                            'min-h-10 rounded-xl px-4 text-sm font-semibold transition-colors',
                            activeTab === 'articles'
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-600 hover:text-slate-900',
                        ].join(' ')}
                    >
                        Manajemen Artikel ({articlesData.stats?.total ?? 0})
                    </button>
                </div>
            </div>

            {feedback && (
                <div
                    role="status"
                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
                >
                    <span>{feedback}</span>
                    <button
                        type="button"
                        onClick={() => setFeedback('')}
                        className="text-xs font-bold text-emerald-800 hover:underline"
                    >
                        Tutup
                    </button>
                </div>
            )}

            {/* KPI Summary Row */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold text-slate-500">Menu Aktif</p>
                    <p className="mt-1 text-2xl font-extrabold text-blue-700">
                        {menusData.stats?.aktif ?? 0}
                    </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold text-slate-500">Menu Nonaktif</p>
                    <p className="mt-1 text-2xl font-extrabold text-slate-700">
                        {menusData.stats?.nonaktif ?? 0}
                    </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold text-slate-500">Artikel Terbit</p>
                    <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                        {articlesData.stats?.terbit ?? 0}
                    </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold text-slate-500">Artikel Arsip</p>
                    <p className="mt-1 text-2xl font-extrabold text-amber-700">
                        {articlesData.stats?.arsip ?? 0}
                    </p>
                </div>
            </section>

            {/* TAB 1: MANAJEMEN MENU */}
            {activeTab === 'menus' && (
                <section className="space-y-4">
                    <div className="flex flex-col justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:p-5">
                        <div className="flex flex-1 flex-wrap gap-3">
                            <input
                                type="search"
                                value={menuFilters.search}
                                onChange={(e) => {
                                    setMenuStatus('loading');
                                    setMenuFilters((p) => ({ ...p, search: e.target.value }));
                                }}
                                placeholder="Cari nama menu atau tag..."
                                className="min-h-11 flex-1 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                            />
                            <select
                                value={menuFilters.status}
                                onChange={(e) => {
                                    setMenuStatus('loading');
                                    setMenuFilters((p) => ({ ...p, status: e.target.value }));
                                }}
                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none"
                            >
                                <option value="">Semua Status</option>
                                <option value="aktif">Aktif</option>
                                <option value="nonaktif">Nonaktif</option>
                            </select>
                        </div>
                        <button
                            type="button"
                            title="Tambahkan menu masak atau warteg baru"
                            onClick={() => {
                                setEditingMenu(null);
                                setMenuModalOpen(true);
                            }}
                            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700"
                        >
                            + Tambah Menu
                        </button>
                    </div>

                    {menuStatus === 'loading' && (
                        <div className="h-48 animate-pulse rounded-3xl border border-slate-200 bg-white" />
                    )}

                    {menuStatus === 'error' && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
                            <p className="font-bold">{menuError}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuStatus('loading');
                                    setMenuReloadKey((p) => p + 1);
                                }}
                                className="mt-3 rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white"
                            >
                                Muat Ulang
                            </button>
                        </div>
                    )}

                    {menuStatus === 'success' && menusData.menus.length === 0 && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                            Belum ada menu yang sesuai filter.
                        </div>
                    )}

                    {menuStatus === 'success' && menusData.menus.length > 0 && (
                        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs">
                            <table className="w-full min-w-[720px] text-left text-sm">
                                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    <tr>
                                        <th className="px-5 py-3.5">Menu</th>
                                        <th className="px-4 py-3.5">Gizi &amp; Gula</th>
                                        <th className="px-4 py-3.5">Harga &amp; Slug Baku</th>
                                        <th className="px-4 py-3.5">Status</th>
                                        <th className="px-5 py-3.5 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {menusData.menus.map((menu) => (
                                        <tr key={menu.id} className="hover:bg-slate-50/70">
                                            <td className="px-5 py-4">
                                                <p className="font-bold text-slate-900">{menu.nama_menu}</p>
                                                {menu.tag && (
                                                    <p className="text-xs text-slate-500">{menu.tag}</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                {(() => {
                                                    const sm = sugarLevelMeta(menu.level_gula);
                                                    return (
                                                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${sm.badge}`}>
                                                            {sm.label}: {menu.gula_gram}g ({menu.gula_sdt} sdt)
                                                        </span>
                                                    );
                                                })()}
                                                <p className="mt-1 text-xs font-bold text-slate-800">
                                                    {menu.kalori_kkal} kkal • Protein {menu.protein_gram}g
                                                </p>
                                            </td>
                                            <td className="px-4 py-4">
                                                <p className="mb-1 text-xs font-extrabold text-slate-900">
                                                    {formatRupiah(menu.estimasi_harga)}
                                                </p>
                                                <div className="flex flex-wrap gap-1">
                                                    {(menu.alat_masak || []).map((slug) => (
                                                        <span
                                                            key={`t-${slug}`}
                                                            className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                                                        >
                                                            {slugLabelMap[slug] || slug}
                                                        </span>
                                                    ))}
                                                    {(menu.bahan_utama || []).map((slug) => (
                                                        <span
                                                            key={`i-${slug}`}
                                                            className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700"
                                                        >
                                                            {slugLabelMap[slug] || slug}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <span
                                                    className={
                                                        menu.status === 'aktif'
                                                            ? 'inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700'
                                                            : 'inline-flex rounded-full bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600'
                                                    }
                                                >
                                                    {menu.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        title="Ubah detail, harga, dan slug alat/bahan menu ini"
                                                        onClick={() => {
                                                            setEditingMenu(menu);
                                                            setMenuModalOpen(true);
                                                        }}
                                                        className="min-h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title={
                                                            menu.status === 'aktif'
                                                                ? 'Nonaktifkan agar tidak muncul di katalog dan rekomendasi'
                                                                : 'Aktifkan kembali agar muncul di katalog dan rekomendasi'
                                                        }
                                                        onClick={() => handleToggleMenuStatus(menu)}
                                                        className={
                                                            menu.status === 'aktif'
                                                                ? 'min-h-9 rounded-lg border border-amber-200 bg-amber-50 px-3 text-xs font-semibold text-amber-900 hover:bg-amber-100'
                                                                : 'min-h-9 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100'
                                                        }
                                                    >
                                                        {menu.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}

            {/* TAB 2: MANAJEMEN ARTIKEL */}
            {activeTab === 'articles' && (
                <section className="space-y-4">
                    <div className="flex flex-col justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:p-5">
                        <div className="flex flex-1 flex-wrap gap-3">
                            <input
                                type="search"
                                value={articleFilters.search}
                                onChange={(e) => {
                                    setArticleStatus('loading');
                                    setArticleFilters((p) => ({ ...p, search: e.target.value }));
                                }}
                                placeholder="Cari judul, kategori, atau sumber..."
                                className="min-h-11 flex-1 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                            />
                            <select
                                value={articleFilters.status}
                                onChange={(e) => {
                                    setArticleStatus('loading');
                                    setArticleFilters((p) => ({ ...p, status: e.target.value }));
                                }}
                                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none"
                            >
                                <option value="">Semua Status</option>
                                <option value="terbit">Terbit</option>
                                <option value="arsip">Arsip</option>
                            </select>
                        </div>
                        <button
                            type="button"
                            title="Tambahkan artikel edukasi baru bersumber resmi"
                            onClick={() => {
                                setEditingArticle(null);
                                setArticleModalOpen(true);
                            }}
                            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700"
                        >
                            + Tambah Artikel
                        </button>
                    </div>

                    {articleStatus === 'loading' && (
                        <div className="h-48 animate-pulse rounded-3xl border border-slate-200 bg-white" />
                    )}

                    {articleStatus === 'error' && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
                            <p className="font-bold">{articleError}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setArticleStatus('loading');
                                    setArticleReloadKey((p) => p + 1);
                                }}
                                className="mt-3 rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white"
                            >
                                Muat Ulang
                            </button>
                        </div>
                    )}

                    {articleStatus === 'success' && articlesData.articles.length === 0 && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                            Belum ada artikel yang sesuai filter.
                        </div>
                    )}

                    {articleStatus === 'success' && articlesData.articles.length > 0 && (
                        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs">
                            <table className="w-full min-w-[720px] text-left text-sm">
                                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    <tr>
                                        <th className="px-5 py-3.5">Judul &amp; Kategori</th>
                                        <th className="px-4 py-3.5">Sumber Referensi</th>
                                        <th className="px-4 py-3.5">Status</th>
                                        <th className="px-5 py-3.5 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {articlesData.articles.map((article) => (
                                        <tr key={article.id} className="hover:bg-slate-50/70">
                                            <td className="px-5 py-4">
                                                <p className="font-bold text-slate-900">{article.judul}</p>
                                                <span className="mt-1 inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                                                    {article.kategori}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <a
                                                    href={article.url_sumber}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-xs font-semibold text-blue-700 hover:underline"
                                                >
                                                    {article.sumber} ↗
                                                </a>
                                            </td>
                                            <td className="px-4 py-4">
                                                <span
                                                    className={
                                                        article.status === 'terbit'
                                                            ? 'inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700'
                                                            : 'inline-flex rounded-full bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600'
                                                    }
                                                >
                                                    {article.status === 'terbit' ? 'Terbit' : 'Arsip'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        title="Ubah judul, konten, dan sumber referensi artikel"
                                                        onClick={() => {
                                                            setEditingArticle(article);
                                                            setArticleModalOpen(true);
                                                        }}
                                                        className="min-h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title={
                                                            article.status === 'terbit'
                                                                ? 'Arsipkan agar tidak tampil di halaman publik'
                                                                : 'Terbitkan agar tampil di halaman publik'
                                                        }
                                                        onClick={() => handleToggleArticleStatus(article)}
                                                        className={
                                                            article.status === 'terbit'
                                                                ? 'min-h-9 rounded-lg border border-amber-200 bg-amber-50 px-3 text-xs font-semibold text-amber-900 hover:bg-amber-100'
                                                                : 'min-h-9 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100'
                                                        }
                                                    >
                                                        {article.status === 'terbit' ? 'Arsipkan' : 'Terbitkan'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}

            {menuModalOpen && (
                <MenuFormModal
                    key={editingMenu ? `menu-${editingMenu.id}` : 'menu-new'}
                    initialMenu={editingMenu}
                    masterSlugs={masterSlugs}
                    onClose={() => setMenuModalOpen(false)}
                    onSubmit={handleSaveMenu}
                />
            )}

            {articleModalOpen && (
                <ArticleFormModal
                    key={editingArticle ? `article-${editingArticle.id}` : 'article-new'}
                    initialArticle={editingArticle}
                    onClose={() => setArticleModalOpen(false)}
                    onSubmit={handleSaveArticle}
                />
            )}
        </div>
    );
}
