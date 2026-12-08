// lean/LeanHome.tsx
// Home: a full-bleed photo fading into the plum with the wardrobe and world
// buttons in thumb reach, the labels drifting across, three invitation
// cards dealt out on scroll, then the idea.
import { Link } from 'react-router-dom';
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { DealtCards, type DealtCard } from './DealtCards';
import { LogoFlow } from './LogoFlow';
import './lean.css';
import { Mused } from './Mused';

const CARDS: DealtCard[] = [
    { n: 'I', title: 'Explore the wardrobe', note: 'Clothes, jewellery and bags from labels worth knowing. Every piece is thoughtfully hand-picked.', to: '/wardrobe', cta: 'Find your next obsession' },
    { n: 'II', title: 'Step into our world', note: 'Join our events in Hong Kong, New York and London.', to: '/events', cta: 'See the evenings' },
    { n: 'III', title: 'Bring your brand', note: 'Making something special? We take on a few new labels each season.', to: '/partner-with-us', cta: 'Apply to join' },
];

export function LeanHome() {
    return (
        <div className="lean min-h-screen">
            <LeanHeader />

            {/* ── Hero: full-bleed photo fading into the plum, actions in thumb reach ── */}
            <section className="bg-plum-dark text-cream relative overflow-hidden">
                <div className="relative flex items-end min-h-[calc(100svh-57px)] md:min-h-[86vh]">
                    <div className="absolute inset-0 md:left-auto md:w-[64%]">
                        <img
                            src="/hero-corridor.jpg"
                            alt="A woman in a black jacket and heels walking down a warm-lit hotel corridor"
                            className="lean-hero-img h-full w-full object-cover object-[50%_35%] md:object-[50%_40%]"
                            fetchPriority="high"
                        />
                        <div className="lean-hero-veil absolute inset-0" />
                        {/* Phones: the logo over the photo */}
                        <div className="md:hidden absolute inset-x-0 top-[27%] flex justify-center pointer-events-none">
                            <HeroLogo className="text-[14vw]" />
                        </div>
                    </div>

                    <p className="absolute top-5 right-5 md:top-8 md:right-6 lean-label text-[10px] opacity-85 text-right lean-fade [text-shadow:0_1px_12px_rgba(30,5,18,0.7)]">
                        HK - NYC - LDN
                    </p>

                    <div className="relative w-full mx-auto max-w-[1400px] px-5 md:px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] md:pb-14">
                        {/* Larger screens: the logo above the title */}
                        <HeroLogo className="hidden md:inline-flex text-[64px] lg:text-[76px] mb-8" />
                        <div className="lean-fade">
                        <h1 className="lean-display text-[52px] md:text-[84px] lg:text-[104px] leading-[0.92]">
                            Curated
                            <br />
                            Marketplace
                        </h1>
                        <p className="lean-display text-[22px] md:text-[30px] mt-4 opacity-95">Source your best finds.</p>
                        <p className="text-[14px] md:text-[15px] leading-relaxed mt-4 max-w-sm opacity-75 [text-wrap:pretty]">
                            A selection of statement pieces from up-and-rising designers around the world. For those who dress to express, not to blend&nbsp;in.
                        </p>
                        <div className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md sm:max-w-none">
                            <Link to="/wardrobe" className="group lean-btn lean-btn-cream justify-between sm:justify-start py-4 sm:py-[0.8rem]">
                                Find your next obsession <Arrow />
                            </Link>
                            <Link to="/events" className="group lean-btn lean-btn-line-light justify-between sm:justify-start py-4 sm:py-[0.8rem]">
                                Step into our world <Arrow />
                            </Link>
                        </div>
                        </div>
                    </div>
                </div>

                {/* ── The labels, drifting across ── */}
                <div className="border-t border-cream/15 pt-8 md:pt-10 pb-4">
                    <p className="lean-label text-[10px] opacity-60 text-center">The labels</p>
                    <LogoFlow />
                </div>

                {/* ── Three ways in: cards dealt out on scroll ── */}
                <div className="border-t border-cream/15">
                    <div className="mx-auto max-w-[1400px] px-5 md:px-6 py-8 md:py-12">
                        <div className="text-center mb-5 md:mb-8">
                            <p className="lean-label text-[10px] opacity-60">Three ways in</p>
                            <p className="lean-hand text-[40px] md:text-[52px] leading-none mt-2" aria-hidden="true">pick a card</p>
                        </div>
                        <DealtCards cards={CARDS} />
                    </div>
                </div>

                {/* ── The idea ── */}
                <div className="border-t border-cream/15">
                    <div className="mx-auto max-w-[1400px] px-5 md:px-6 py-10 md:py-14 grid md:grid-cols-12 gap-8">
                        <p className="md:col-span-12 text-center lean-label text-[10px] opacity-60">The idea</p>
                        <div className="md:col-span-5">
                            <h2 className="lean-display text-[44px] md:text-[56px] leading-[1.02]">
                                More than what you wear.
                            </h2>
                        </div>
                        <div className="md:col-span-6 md:col-start-7">
                            <p className="text-[16px] md:text-[17px] leading-relaxed opacity-85 max-w-lg">
                                <Mused /> was born from a simple belief: those who make the fashion industry shine and those who give it value deserve a seat at the same table.
                            </p>
                            <p className="text-[16px] md:text-[17px] leading-relaxed mt-6 opacity-85 max-w-lg">
                                A curated marketplace and community, built on the idea that sourcing uniqueness should be easier and fashion should feel more personal.
                            </p>
                            <p className="text-[16px] md:text-[17px] leading-relaxed mt-6 opacity-85">From Hong Kong to New York, and now London.</p>
                            <p className="lean-display text-[16px] md:text-[17px] leading-relaxed mt-1">
                                Let your clothes inspire. Let yourself be&nbsp;<span className="font-kaldera not-italic tracking-[0.02em]">MUSED</span>.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <LeanFooter />
        </div>
    );
}

function Arrow() {
    return (
        <svg width="20" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
            <path d="M0 4h21M17.5 0.5 21 4l-3.5 3.5" stroke="currentColor" strokeWidth="0.9" />
        </svg>
    );
}

// The order the letters of MUSED, then the digits of 852, appear in:
// scattered, not left to right
const LETTER_ORDER = [1, 3, 0, 4, 2];
const DIGIT_ORDER = [6, 5, 7];

// The logo over the hero photo, its letters surfacing one by one
function HeroLogo({ className = '' }: { className?: string }) {
    return (
        <span
            aria-hidden="true"
            className={`flex-col items-center font-kaldera leading-none text-cream [text-shadow:0_2px_30px_rgba(30,5,18,0.45)] ${className.includes('hidden') ? '' : 'inline-flex'} ${className}`}
        >
                <span className="tracking-[0.02em]">
                    {'MUSED'.split('').map((l, i) => (
                        <span key={i} className="lean-logo-letter inline-block" style={{ '--i': LETTER_ORDER[i] } as React.CSSProperties}>
                            {l}
                        </span>
                    ))}
                </span>
                <span className="text-[0.48em] mt-[0.22em] tracking-[0.04em]">
                    {'852'.split('').map((d, i) => (
                        <span key={i} className="lean-logo-letter inline-block" style={{ '--i': DIGIT_ORDER[i] } as React.CSSProperties}>
                            {d}
                        </span>
                    ))}
                </span>
        </span>
    );
}
