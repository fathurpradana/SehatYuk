import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import HomePage from './features/home/HomePage';
import StokAlatPage from './features/pantry/StokAlatPage';
import MasakVsBeliPage from './features/compare/MasakVsBeliPage';
import KebiasaanSehatPage from './features/habits/KebiasaanSehatPage';
import AuthPage from './features/auth/AuthPage';
import ComingSoonPage from './components/ComingSoonPage';

export default function SehatYukApp() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route element={<PublicLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/stok-alat" element={<StokAlatPage />} />
                        <Route path="/masak-vs-beli" element={<MasakVsBeliPage />} />
                        <Route path="/kebiasaan-sehat" element={<KebiasaanSehatPage />} />
                        <Route path="/masuk" element={<AuthPage defaultMode="login" />} />
                        <Route path="/daftar" element={<AuthPage defaultMode="register" />} />
                        <Route
                            path="/admin"
                            element={
                                <ComingSoonPage
                                    phaseLabel="Tahap Berikutnya • FR-11 & FR-12"
                                    title="Panel Admin CRUD Menu & Artikel"
                                    description="Akun admin terverifikasi. Halaman pengelolaan CRUD Menu (berbasis Master Slug) dan Artikel Edukasi akan dibangun pada tahap berikutnya."
                                />
                            }
                        />
                        <Route path="/katalog" element={<Navigate to="/masak-vs-beli" replace />} />
                        <Route path="/artikel" element={<Navigate to="/kebiasaan-sehat" replace />} />
                        <Route path="/tren" element={<Navigate to="/kebiasaan-sehat" replace />} />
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
