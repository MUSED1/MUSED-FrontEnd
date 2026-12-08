// lean/LeanAbout.tsx
// Our story, told in order: where we started, what we noticed, the question
// it raised, what we built, and what MUSED does today. Signed by Jana & Eva.
// The founders' words are used exactly as written; nothing is repeated.
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import { ReadingProgress } from './ReadingProgress';
import './lean.css';

const CONTACT_EMAIL = 'info@mused852.com';
const INSTAGRAM_URL = 'https://www.instagram.com/mused852/';

// One type scale for the whole story, like a magazine feature:
// a numbered kicker, a title of one size, and a narrow column of body text
const KICKER = 'lean-label text-[10px] opacity-60';
const TITLE = 'lean-display text-[30px] md:text-[48px] leading-[1.05] mt-2 md:mt-3 [text-wrap:balance]';
const BODY = 'text-[16px] md:text-[19px] leading-[1.6] md:leading-[1.75] opacity-90 [text-wrap:pretty]';
const COLUMN = 'mx-auto max-w-[36rem] px-5';

export function LeanAbout() {
    return (
        <div className="lean min-h-screen">
            <LeanHeader />
            <ReadingProgress />

            {/* ── Opening: the skyline fading into the plum ── */}
            <section className="bg-plum-dark text-cream relative overflow-hidden">
                <div className="relative flex items-end min-h-[calc(74svh-57px)] md:min-h-[68vh]">
                    <div className="absolute inset-x-0 top-0 h-[80%] md:h-auto md:inset-y-0 md:left-auto md:w-[50%]">
                        <img
                            src="/clothe27.jpg"
                            alt="A woman in a floral dress looking out over the Hong Kong skyline at night"
                            className="h-full w-full object-cover object-[50%_30%]"
                            fetchPriority="high"
                        />
                        <div className="lean-hero-veil lean-events-veil absolute inset-0" />
                    </div>

                    <div className="relative w-full mx-auto max-w-[1400px] px-5 md:px-6 pb-[max(2rem,env(safe-area-inset-bottom))] md:pb-14 lean-fade">
                        <p className="lean-label text-[10px] opacity-75">Our story</p>
                        <h1 className="lean-display text-[42px] md:text-[64px] lg:text-[80px] leading-[1] mt-4 md:max-w-[48%]">
                            A powerhouse for rising&nbsp;brands.
                        </h1>
                        <p className="text-[16px] md:text-[19px] leading-[1.6] mt-5 opacity-90 md:max-w-[46%] [text-wrap:pretty]">
                            <span>A curated digital closet for unique pieces from emerging designers, made with&nbsp;intention.</span>
                            <br />
                            <span className="font-kaldera tracking-[0.02em]">MUSED</span> is a place to discover and be&nbsp;discovered.
                        </p>
                    </div>
                </div>
            </section>

            {/* ── I: where it started ── */}
            <section className="bg-plum-dark text-cream pt-6 md:pt-12 pb-2">
                <header className="mx-auto max-w-[52rem] px-5 text-center">
                    <p className={KICKER}>I &nbsp;·&nbsp; Where it started</p>
                    <h2 className={TITLE}>We started in Hong Kong &amp; now building&nbsp;beyond.</h2>
                </header>

                {/* Phones: one column. Larger screens: the story beside the photo */}
                <div className="mx-auto max-w-[72rem] px-5 md:px-6 mt-4 md:mt-10 md:grid md:grid-cols-2 md:gap-14 md:items-center">
                    <div className="max-w-[36rem] mx-auto md:mx-0">
                        <p className={BODY}>
                            We arrived in Hong Kong, one of the most international cities in the world. Everyone around us wore unique pieces, found
                            on their travels or from labels back home we had never heard of. We were{' '}
                            <span className="font-kaldera tracking-[0.02em]">MUSED</span>, and one question kept coming&nbsp;back:
                        </p>

                        {/* The question that started it all, as a pull quote */}
                        <blockquote className="my-3 md:my-7 text-center">
                            <p className="lean-display text-[28px] md:text-[44px] leading-[1.05] my-1.5 md:my-4">&ldquo;Where is it from?&rdquo;</p>
                        </blockquote>

                        <p className={BODY}>
                            Asking it again and again, we discovered designers we wished we&rsquo;d known about sooner and fell in love with the
                            stories behind their creations. From there, a community of 500+ grew across Hong Kong, New York and&nbsp;London.
                        </p>
                    </div>

                    <figure className="mt-4 md:mt-0">
                        <img
                            src="/t1.jpg"
                            alt="Jana and Eva on a rooftop in Hong Kong at night"
                            loading="lazy"
                            className="w-full aspect-[2/1] md:aspect-[4/5] md:max-h-[64vh] object-cover object-[50%_35%]"
                        />
                        <figcaption className="lean-display text-[14px] opacity-70 mt-2">Jana &amp; Eva, Hong Kong.</figcaption>
                    </figure>
                </div>
            </section>

            {/* ── II + III: phone stacks them; computer puts the laughing photo left, the text right ── */}
            <section className="bg-plum-dark text-cream pt-8 md:pt-12 pb-5 md:pb-12">
                <div className="md:mx-auto md:max-w-[72rem] md:px-6 md:grid md:grid-cols-12 md:gap-14 md:items-center">
                    <figure className="hidden md:block md:col-span-5">
                        <img src="/jana-eva-hk-2.jpg" alt="Jana and Eva, arm in arm, in Hong Kong" loading="lazy" className="w-full aspect-[4/5] max-h-[78vh] object-cover object-[45%_30%]" />
                    </figure>
                    <div className="md:col-span-7">
                        {/* II: the question it raised */}
                        <header className="mx-auto max-w-[52rem] px-5 md:px-0 text-center md:text-left">
                            <p className={KICKER}>II &nbsp;·&nbsp; The opportunity</p>
                            <h2 className={TITLE}>Something was&nbsp;missing.</h2>
                        </header>
                        <div className={`${COLUMN} md:mx-0 md:px-0 mt-4 md:mt-5 text-center md:text-left`}>
                            <p className={BODY}>Why should finding something unique be so&nbsp;complicated?</p>
                            <p className={`${BODY} mt-3`}>And why are the people behind fashion so often disconnected from those who bring it to&nbsp;life?</p>
                        </div>

                        {/* III: what we built, and why it exists */}
                        <header className="mx-auto max-w-[52rem] px-5 md:px-0 text-center md:text-left mt-10 md:mt-12">
                            <p className={KICKER}>III &nbsp;·&nbsp; Why we exist</p>
                            <h2 className={TITLE}>So we built&nbsp;<span className="font-kaldera not-italic tracking-[0.02em]">MUSED</span>.</h2>
                        </header>
                        <div className={`${COLUMN} md:mx-0 md:px-0 mt-4 md:mt-5`}>
                            <p className={`${BODY}`}>
                                <span className="font-kaldera not-italic tracking-[0.02em]">MUSED</span> helps fashion lovers discover and shop emerging brands through a curated digital wardrobe and exclusive
                                events. We give independent designers a space to reach new audiences, connect with fellow founders, and grow
                                their&nbsp;businesses.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Signed ── */}
            <section className="bg-plum-dark text-cream pt-5 md:pt-8 pb-10 md:pb-14">
                <div className="mx-auto max-w-[1100px] px-5 md:px-6 md:grid md:grid-cols-12 md:gap-12 md:items-center">
                    <figure className="md:hidden">
                        <img src="/jana-eva-hk-2.jpg" alt="Jana and Eva, arm in arm, in Hong Kong" loading="lazy" className="w-full aspect-[5/4] object-cover object-top" />
                    </figure>
                    <div className="md:col-span-12 mt-6 md:mt-0 text-center">
                        <p className={KICKER}>With love</p>
                        <p className={TITLE}>
                            Let your clothes inspire. Let yourself be&nbsp;<span className="font-kaldera not-italic tracking-[0.02em]">MUSED</span>.
                        </p>
                        <p className="lean-hand text-[46px] md:text-[56px] mt-3 leading-none">Jana &amp; Eva</p>
                        <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6 lean-label text-[10px] opacity-70">
                            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hover:opacity-100">
                                @mused852 on Instagram
                            </a>
                            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:opacity-100">
                                {CONTACT_EMAIL}
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            <LeanFooter />
        </div>
    );
}
