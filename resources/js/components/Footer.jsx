import { useState } from 'react';
import { Link } from 'react-router-dom';
import ScientificSourcesModal from './ScientificSourcesModal';

export default function Footer() {
    const [sourcesOpen, setSourcesOpen] = useState(false);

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
                                <p className="text-sm font-bold text-slate-900">SehatYuk Padang</p>
                                <p className="text-xs text-slate-500">
                                    Kota Padang • Proporsi Ideal &amp; Kontrol Gula
                                </p>
                            </div>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600">
                            Asisten diet proporsi tubuh ideal, analisis gizi kuliner Padang, dan
                            pemantau gula harian berbasis TKPI Kemenkes RI &amp; WHO.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase">
                            Menu Utama Web
                        </h3>
                        <ul className="mt-3 space-y-2 text-sm text-slate-600">
                            <li>
                                <Link to="/" className="hover:text-blue-700">
                                    Beranda Kesehatan
                                </Link>
                            </li>
                            <li>
                                <Link to="/padang-ai" className="hover:text-blue-700">
                                    Snap &amp; Cek Gizi AI • Tukar Menu Padang
                                </Link>
                            </li>
                            <li>
                                <Link to="/proporsi-target" className="hover:text-blue-700">
                                    Cek Proporsi Tubuh &amp; Target Diet
                                </Link>
                            </li>
                            <li>
                                <Link to="/menu-diet" className="hover:text-blue-700">
                                    Menu Diet 3-Tier &amp; Cek Gula
                                </Link>
                            </li>
                            <li>
                                <Link to="/tren-edukasi" className="hover:text-blue-700">
                                    Grafik Tren Mingguan &amp; Artikel Gizi
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                        <p className="text-xs font-bold tracking-wider text-amber-900 uppercase">
                            Catatan Non-Diagnostik
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-amber-950/85">
                            SehatYuk Padang mengacu pada TKPI Kemenkes RI, Permenkes AKG &amp; Isi
                            Piringku, G4-G1-L5, WHO, serta Mifflin-St Jeor. Bukan alat diagnosis
                            medis klinis.
                        </p>
                        <button
                            type="button"
                            onClick={() => setSourcesOpen(true)}
                            className="mt-2.5 inline-flex text-xs font-extrabold text-amber-900 underline hover:text-amber-700"
                        >
                            Lihat 5 Referensi Ilmiah Resmi ↗
                        </button>
                    </div>
                </div>

                <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
                    <p>&copy; 2026 Tim Pengembang SehatYuk Padang. Seluruh hak cipta dilindungi.</p>
                    <p>Sinkron Web React &amp; Mobile Flutter • REST API v4.0</p>
                </div>
            </div>
            <ScientificSourcesModal open={sourcesOpen} onClose={() => setSourcesOpen(false)} />
        </footer>
    );
}
