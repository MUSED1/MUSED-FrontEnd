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

const CARDS: DealtCard[] = [
    { n: 'I', title: 'Explore the wardrobe', note: 'Clothes, jewellery and bags from labels worth knowing. Every piece hand-picked.', to: '/wardrobe', cta: 'Find your next obsession' },
    { n: 'II', title: 'Come to an evening', note: 'Small rooms in Hong Kong, New York and London. By invitation.', to: '/events', cta: 'See the evenings' },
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
                    </div>

                    <div className="relative w-full mx-auto max-w-[1400px] px-5 md:px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] md:pb-20 lean-fade">
                        <p className="lean-label text-[10px] opacity-75">Hong Kong · New York · London</p>
                        <h1 className="lean-display text-[52px] md:text-[84px] lg:text-[104px] leading-[0.92] mt-4">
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

                {/* ── The labels, drifting across ── */}
                <div className="border-t border-cream/15 pt-8 md:pt-10 pb-4">
                    <p className="lean-label text-[10px] opacity-60 text-center">The labels</p>
                    <LogoFlow />
                </div>

                {/* ── Three ways in: cards dealt out on scroll ── */}
                <div className="border-t border-cream/15">
                    <div className="mx-auto max-w-[1400px] px-5 md:px-6 py-16 md:py-24">
                        <div className="text-center mb-10 md:mb-14">
                            <p className="lean-label text-[10px] opacity-60">Three ways in</p>
                            <p className="lean-hand text-[44px] md:text-[56px] mt-1" aria-hidden="true">pick a card</p>
                        </div>
                        <DealtCards cards={CARDS} />
                    </div>
                </div>

                {/* ── The idea ── */}
                <div className="border-t border-cream/15">
                    <div className="mx-auto max-w-[1400px] px-5 md:px-6 py-14 md:py-20 grid md:grid-cols-12 gap-8">
                        <div className="md:col-span-5">
                            <p className="lean-display opacity-70 text-[15px]">the idea</p>
                            <h2 className="lean-display text-[44px] md:text-[56px] leading-[1.02] mt-2">
                                More than what you wear.
                            </h2>
                        </div>
                        <div className="md:col-span-6 md:col-start-7">
                            <p className="text-[16px] md:text-[17px] leading-relaxed opacity-85 max-w-lg">
                                MUSED was born from a simple belief: those who make the fashion industry shine and those who give it value deserve a seat at the same table.
                            </p>
                            <p className="text-[16px] md:text-[17px] leading-relaxed mt-6 opacity-85 max-w-lg">
                                A curated marketplace and community, built on the idea that sourcing uniqueness should be simpler and fashion should feel more personal.
                            </p>
                            <p className="text-[16px] md:text-[17px] leading-relaxed mt-6 opacity-85">From Hong Kong to New York, and now London.</p>
                            <p className="lean-display text-[16px] md:text-[17px] leading-relaxed mt-1">
                                Let your clothes inspire. Let yourself be&nbsp;mused.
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
