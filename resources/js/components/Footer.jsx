import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="mt-16 border-t border-slate-200 bg-white">
            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid gap-8 md:grid-cols-3">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-xs font-extrabold text-white">
                                SY
                            </span>
                            <div>
                                <p className="text-sm font-bold text-slate-900">SehatYuk</p>
                                <p className="text-xs text-slate-500">Jaga Badan, Jaga Dompet</p>
                            </div>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600">
                            Pendamping kebiasaan sehat dan pengelolaan anggaran makan harian anak kos dengan alur
                            cek bahan &amp; alat terlebih dahulu sebelum terpaksa beli.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase">
                            Menu Utama Web
                        </h3>
                        <ul className="mt-3 space-y-2 text-sm text-slate-600">
                            <li>
                                <Link to="/" className="hover:text-blue-700">
                                    Beranda
                                </Link>
                            </li>
                            <li>
                                <Link to="/stok-alat" className="hover:text-blue-700">
                                    Cek Stok &amp; Alat Masak
                                </Link>
                            </li>
                            <li>
                                <Link to="/masak-vs-beli" className="hover:text-blue-700">
                                    Masak vs Beli (3-Tier)
                                </Link>
                            </li>
                            <li>
                                <Link to="/kebiasaan-sehat" className="hover:text-blue-700">
                                    Kebiasaan Sehat &amp; Tren
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                        <p className="text-xs font-bold tracking-wider text-amber-900 uppercase">
                            Catatan Non-Diagnostik
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-amber-950/85">
                            SehatYuk adalah alat bantu pencatatan kebiasaan harian dan anggaran makan secara
                            edukatif. Aplikasi ini bukan layanan diagnosis medis, anjuran terapi/obat, ataupun
                            pengganti tenaga kesehatan profesional.
                        </p>
                    </div>
                </div>

                <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
                    <p>&copy; 2026 Tim Pengembang SehatYuk. Seluruh hak cipta dilindungi.</p>
                    <p>Sinkron dengan Aplikasi Mobile Flutter &amp; REST API SehatYuk</p>
                </div>
            </div>
        </footer>
    );
}
