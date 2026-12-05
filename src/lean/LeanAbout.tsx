// lean/LeanAbout.tsx
// Our story: why MUSED exists and where it started, in the words of
// mused852.com and the founders, signed by Jana & Eva. Kept apart from Home:
// no shop, events or brand pitches here.
import { LeanHeader } from './LeanHeader';
import { LeanFooter } from './LeanFooter';
import './lean.css';

const CONTACT_EMAIL = 'info@mused852.com';
const INSTAGRAM_URL = 'https://www.instagram.com/mused852/';
const NUMBERS = [
    { value: '500+', label: 'Community members' },
    { value: '3', label: 'Cities: Hong Kong, New York, London' },
    { value: '1', label: 'Suitcase each, to start' },
];

export function LeanAbout() {
    return (
        <div className="lean min-h-screen">
            <LeanHeader />

            {/* ── Hero: the skyline fading into the plum ── */}
            <section className="bg-plum-dark text-cream relative overflow-hidden">
                <div className="relative flex items-end min-h-[calc(88svh-57px)] md:min-h-[80vh]">
                    <div className="absolute inset-x-0 top-0 h-[80%] md:h-auto md:inset-y-0 md:left-auto md:w-[50%]">
                        <img
                            src="/clothe27.jpg"
                            alt="A woman in a floral dress looking out over the Hong Kong skyline at night"
                            className="h-full w-full object-cover object-[50%_30%]"
                            fetchPriority="high"
                        />
                        <div className="lean-hero-veil lean-events-veil absolute inset-0" />
                    </div>

                    <div className="relative w-full mx-auto max-w-[1400px] px-5 md:px-6 pb-[max(2rem,env(safe-area-inset-bottom))] md:pb-20 lean-fade">
                        <p className="lean-label text-[10px] opacity-75">Our story</p>
                        <h1 className="lean-display text-[42px] md:text-[64px] lg:text-[80px] leading-[1] mt-4 md:max-w-[48%]">
                            A powerhouse for rising&nbsp;brands.
                        </h1>
                        <p className="text-[16px] md:text-[17px] leading-relaxed mt-5 max-w-md opacity-85 [text-wrap:pretty]">
                            A curated digital closet for unique pieces from emerging designers, made with intention. A place to discover
                            &amp; get&nbsp;discovered.
                        </p>
                    </div>
                </div>

                {/* Why MUSED exists, in one breath */}
                <div className="border-t border-cream/15 px-5 md:px-6 pt-14 md:pt-20 text-center">
                    <p className="lean-label text-[10px] opacity-60">Why we exist</p>
                    <p className="mx-auto max-w-3xl pt-6 pb-14 md:pb-20 text-center lean-display text-[22px] md:text-[30px] leading-[1.35] [text-wrap:pretty]">
                        MUSED helps consumers discover and shop emerging fashion brands through a curated digital wardrobe and exclusive
                        events, while giving independent designers access to new customers, a community of founders, and opportunities to
                        grow their&nbsp;businesses.
                    </p>
                </div>
            </section>

            {/* ── Where it started ── */}
            <section className="bg-plum-dark text-cream">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 py-16 md:py-24 grid md:grid-cols-12 gap-10 md:gap-12 items-center">
                    <div className="md:col-span-5">
                        <img
                            src="/t1.jpg"
                            alt="Jana and Eva on a rooftop in Hong Kong at night"
                            loading="lazy"
                            className="w-full aspect-[4/5] object-cover object-center"
                        />
                    </div>
                    <div className="md:col-span-6 md:col-start-7">
                        <p className="lean-label text-[10px] opacity-60">Where it started</p>
                        <h2 className="lean-display text-[38px] md:text-[50px] leading-[1.04] mt-3">
                            We started in Hong Kong &amp; now building&nbsp;beyond.
                        </h2>
                        <div className="mt-6 space-y-5 text-[16px] md:text-[17px] leading-relaxed max-w-lg opacity-85 [text-wrap:pretty]">
                            <p>
                                We arrived in Hong Kong with one suitcase each, living in a tiny room. We noticed hidden gems tucked away in
                                wardrobes and girls with incredible style walking the streets. We were MUSED.
                            </p>
                            <p>
                                From there, a community of 500+ grew across Hong Kong, New York and London. We found ourselves constantly
                                asking girls where they found their pieces, discovering designers we wished we&rsquo;d known about sooner, and
                                falling in love with the stories behind their creations.
                            </p>
                            <p>
                                It made us wonder: why should finding something unique be so complicated? And why weren&rsquo;t the people
                                who make the fashion industry shine sitting at the same table as those who give it value?
                            </p>
                            <p>That&rsquo;s what we wanted to change. So we built MUSED.</p>
                        </div>
                        <p className="lean-display text-[24px] md:text-[28px] leading-snug mt-8">
                            Let your clothes inspire. Let yourself be&nbsp;mused.
                        </p>
                    </div>
                </div>
            </section>

            {/* ── The numbers ── */}
            <section className="mx-auto max-w-[1400px] px-5 md:px-6 py-14 md:py-20">
                <ul className="grid sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-plum/15">
                    {NUMBERS.map((n) => (
                        <li key={n.label} className="py-7 sm:py-0 text-center">
                            <p className="lean-display text-[52px] md:text-[64px] leading-none">{n.value}</p>
                            <p className="lean-label text-[10px] opacity-60 mt-3">{n.label}</p>
                        </li>
                    ))}
                </ul>
            </section>

            {/* ── Signed by the founders ── */}
            <section className="border-t border-plum/15">
                <div className="mx-auto max-w-[1400px] px-5 md:px-6 py-16 md:py-20 text-center">
                    <p className="lean-display text-[24px] md:text-[30px]">With love,</p>
                    <p className="lean-hand text-[46px] md:text-[56px] mt-2 leading-none">Jana &amp; Eva</p>
                    <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6 lean-label text-[10px] opacity-70">
                        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hover:opacity-100">
                            @mused852 on Instagram
                        </a>
                        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:opacity-100">
                            {CONTACT_EMAIL}
                        </a>
                    </div>
                </div>
            </section>

            <LeanFooter />
        </div>
    );
}
