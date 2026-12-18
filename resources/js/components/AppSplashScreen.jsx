import { useEffect, useState } from 'react';

const BRAND_LETTERS = [
    { char: 'S', accent: false },
    { char: 'e', accent: false },
    { char: 'h', accent: false },
    { char: 'a', accent: false },
    { char: 't', accent: false },
    { char: 'Y', accent: true },
    { char: 'u', accent: true },
    { char: 'k', accent: true },
];

const VALUE_PILLS = [
    { icon: '✓', text: 'Hitung Proporsi TB & BB', delay: '920ms' },
    { icon: '⚡', text: 'Menu Diet & Kontrol Gula', delay: '1080ms' },
    { icon: '✦', text: 'Sehat Sesuai Budget', delay: '1240ms' },
];

const PARTICLES = [
    { left: '12%', top: '78%', size: 'h-1.5 w-1.5', color: 'bg-sky-300', delay: '0ms' },
    { left: '24%', top: '86%', size: 'h-2 w-2', color: 'bg-amber-300', delay: '350ms' },
    { left: '37%', top: '74%', size: 'h-1 w-1', color: 'bg-white', delay: '700ms' },
    { left: '52%', top: '88%', size: 'h-1.5 w-1.5', color: 'bg-blue-300', delay: '200ms' },
    { left: '66%', top: '80%', size: 'h-2 w-2', color: 'bg-amber-300', delay: '550ms' },
    { left: '78%', top: '76%', size: 'h-1.5 w-1.5', color: 'bg-sky-200', delay: '150ms' },
    { left: '88%', top: '84%', size: 'h-1.5 w-1.5', color: 'bg-white', delay: '650ms' },
    { left: '18%', top: '34%', size: 'h-1 w-1', color: 'bg-amber-200', delay: '450ms' },
    { left: '82%', top: '30%', size: 'h-1.5 w-1.5', color: 'bg-sky-300', delay: '300ms' },
];

const TOTAL_INTRO_MS = 2300;
const EXIT_DURATION_MS = 580;

export default function AppSplashScreen() {
    const [phase, setPhase] = useState('visible');
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        let frameId = 0;
        const startTime = performance.now();

        const tick = (now) => {
            const elapsed = now - startTime;
            const ratio = Math.min(elapsed / TOTAL_INTRO_MS, 1);
            // Smooth cubic ease-out curve for the percentage counter
            const eased = 1 - Math.pow(1 - ratio, 3);
            setProgress(Math.round(eased * 100));

            if (ratio < 1) {
                frameId = window.requestAnimationFrame(tick);
            }
        };

        frameId = window.requestAnimationFrame(tick);

        const exitTimer = window.setTimeout(() => {
            setPhase('exiting');
        }, TOTAL_INTRO_MS);

        const doneTimer = window.setTimeout(() => {
            setPhase('done');
        }, TOTAL_INTRO_MS + EXIT_DURATION_MS);

        return () => {
            window.cancelAnimationFrame(frameId);
            window.clearTimeout(exitTimer);
            window.clearTimeout(doneTimer);
        };
    }, []);

    const handleSkip = () => {
        setProgress(100);
        setPhase('exiting');
        window.setTimeout(() => setPhase('done'), 420);
    };

    if (phase === 'done') {
        return null;
    }

    return (
        <div
            aria-label="Memuat SehatYuk"
            className={[
                'fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#050e24] via-[#0d2459] to-[#1d5bd6] px-6 text-white transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]',
                phase === 'exiting'
                    ? 'pointer-events-none -translate-y-full rounded-b-[48px] opacity-90'
                    : 'translate-y-0 opacity-100',
            ].join(' ')}
        >
            {/* Subtle Architectural Dot Grid */}
            <div aria-hidden="true" className="splash-grid-bg pointer-events-none absolute inset-0 opacity-50" />

            {/* Ambient Volumetric Light Orbs */}
            <div
                aria-hidden="true"
                className="splash-orb-drift pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="splash-orb-drift pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-amber-300/18 blur-3xl"
            />

            {/* Floating Micro-Particles */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {PARTICLES.map((dot, idx) => (
                    <span
                        key={idx}
                        style={{ left: dot.left, top: dot.top, animationDelay: dot.delay }}
                        className={`splash-particle absolute rounded-full ${dot.size} ${dot.color}`}
                    />
                ))}
            </div>

            {/* Subtle Skip Button */}
            <button
                type="button"
                onClick={handleSkip}
                className="absolute top-5 right-5 z-20 inline-flex min-h-10 items-center gap-1 rounded-full border border-white/15 bg-white/10 px-4 text-xs font-semibold text-blue-100 backdrop-blur-md transition-colors hover:bg-white/20 hover:text-white"
            >
                Lewati <span aria-hidden="true">&rarr;</span>
            </button>

            {/* Center Stage */}
            <div className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
                {/* Kinetic Orbital Emblem */}
                <div className="relative flex h-32 w-32 items-center justify-center">
                    {/* Expanding Light Pulse Ripple */}
                    <span className="splash-pulse-ring absolute inset-3 rounded-full border border-sky-300/50" />

                    {/* Outer Counter-Rotating Dashed Orbit */}
                    <svg
                        viewBox="0 0 140 140"
                        className="splash-orbit-ccw absolute inset-0 h-full w-full"
                        aria-hidden="true"
                    >
                        <circle
                            cx="70"
                            cy="70"
                            r="64"
                            fill="none"
                            stroke="rgba(147, 197, 253, 0.35)"
                            strokeWidth="1.5"
                            strokeDasharray="10 10"
                        />
                        <circle cx="70" cy="6" r="4" fill="#fbbf24" />
                    </svg>

                    {/* Inner Fast Glowing Arc Orbit */}
                    <svg
                        viewBox="0 0 120 120"
                        className="splash-orbit-cw absolute inset-2.5 h-[calc(100%-20px)] w-[calc(100%-20px)]"
                        aria-hidden="true"
                    >
                        <defs>
                            <linearGradient id="orbitArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                                <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.85" />
                                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.95" />
                            </linearGradient>
                        </defs>
                        <circle
                            cx="60"
                            cy="60"
                            r="54"
                            fill="none"
                            stroke="url(#orbitArcGrad)"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeDasharray="110 230"
                        />
                    </svg>

                    {/* Center Glass-White SY Emblem with Metallic Sheen */}
                    <div className="splash-emblem-reveal relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-[26px] bg-white text-2xl font-extrabold tracking-tight text-[#0a1c44] shadow-2xl shadow-blue-950/60 ring-4 ring-white/20">
                        <span className="relative z-10">SY</span>
                        <span
                            aria-hidden="true"
                            className="splash-sheen pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-blue-200/80 to-transparent"
                        />
                    </div>
                </div>

                {/* Staggered Letter-by-Letter Brand Title */}
                <h1
                    aria-label="SehatYuk"
                    className="mt-7 text-4xl font-extrabold tracking-tight sm:text-5xl"
                >
                    {BRAND_LETTERS.map((item, idx) => (
                        <span
                            key={idx}
                            style={{ animationDelay: `${360 + idx * 55}ms` }}
                            className={[
                                'splash-char',
                                item.accent
                                    ? 'bg-gradient-to-r from-sky-200 via-white to-amber-300 bg-clip-text text-transparent'
                                    : 'text-white',
                            ].join(' ')}
                        >
                            {item.char}
                        </span>
                    ))}
                </h1>

                {/* Expanding Gold Divider Line */}
                <div className="splash-line-expand mt-3 h-0.5 w-28 rounded-full bg-gradient-to-r from-transparent via-amber-300 to-transparent" />

                {/* Tagline */}
                <p
                    style={{ animationDelay: '780ms' }}
                    className="splash-pill mt-3 text-sm font-semibold tracking-wide text-blue-100 sm:text-base"
                >
                    Proporsi Ideal, Gula Terkontrol — Sehat Nggak Harus Mahal
                </p>

                {/* 3-Pill Micro-Story Cascade */}
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {VALUE_PILLS.map((pill) => (
                        <span
                            key={pill.text}
                            style={{ animationDelay: pill.delay }}
                            className="splash-pill inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-md"
                        >
                            <span className="text-amber-300" aria-hidden="true">
                                {pill.icon}
                            </span>
                            <span>{pill.text}</span>
                        </span>
                    ))}
                </div>

                {/* Live Progress Bar + Percentage */}
                <div className="mt-8 w-full max-w-xs">
                    <div className="mb-2 flex items-center justify-between text-[11px] font-semibold tracking-wider text-blue-200 uppercase">
                        <span>Menyiapkan Ruang Sehatmu</span>
                        <span className="tabular-nums text-amber-300">{progress}%</span>
                    </div>
                    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                        <div
                            style={{ width: `${progress}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-sky-300 via-white to-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.85)] transition-[width] duration-75"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
