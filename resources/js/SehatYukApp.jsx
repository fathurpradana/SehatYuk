import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import AppSplashScreen from './components/AppSplashScreen';
import RouteTransitionLoader from './components/RouteTransitionLoader';
import HomePage from './features/home/HomePage';
import ProporsiTargetPage from './features/profile/ProporsiTargetPage';
import MenuDietGulaPage from './features/diet/MenuDietGulaPage';
import PadangFeaturesPage from './features/padang/PadangFeaturesPage';
import TrenEdukasiPage from './features/trends/TrenEdukasiPage';
import AuthPage from './features/auth/AuthPage';
import AdminDashboardPage from './features/admin/AdminDashboardPage';
import ComingSoonPage from './components/ComingSoonPage';

export default function SehatYukApp() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppSplashScreen />
                <RouteTransitionLoader />
                <Routes>
                    {/* Standalone Auth Pages */}
                    <Route path="/masuk" element={<AuthPage defaultMode="login" />} />
                    <Route path="/daftar" element={<AuthPage defaultMode="register" />} />

                    {/* Separate Standalone Admin Panel */}
                    <Route
                        path="/admin"
                        element={
                            <AdminRoute>
                                <AdminLayout />
                            </AdminRoute>
                        }
                    >
                        <Route index element={<AdminDashboardPage />} />
                    </Route>

                    {/* Protected User Web Application */}
                    <Route
                        element={
                            <ProtectedRoute>
                                <PublicLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route path="/" element={<HomePage />} />
                        <Route path="/padang-ai" element={<PadangFeaturesPage />} />
                        <Route path="/proporsi-target" element={<ProporsiTargetPage />} />
                        <Route path="/menu-diet" element={<MenuDietGulaPage />} />
                        <Route path="/tren-edukasi" element={<TrenEdukasiPage />} />

                        {/* Clean redirects from legacy routes */}
                        <Route path="/stok-alat" element={<Navigate to="/proporsi-target" replace />} />
                        <Route path="/masak-vs-beli" element={<Navigate to="/menu-diet" replace />} />
                        <Route path="/kebiasaan-sehat" element={<Navigate to="/tren-edukasi" replace />} />
                        <Route path="/katalog" element={<Navigate to="/menu-diet" replace />} />
                        <Route path="/artikel" element={<Navigate to="/tren-edukasi" replace />} />
                        <Route path="/tren" element={<Navigate to="/tren-edukasi" replace />} />
                        <Route
                            path="*"
                            element={
                                <ComingSoonPage
                                    phaseLabel="404"
                                    title="Halaman Tidak Ditemukan"
                                    description="Alamat yang Anda tuju tidak tersedia di portal SehatYuk."
                                />
                            }
                        />
                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}
