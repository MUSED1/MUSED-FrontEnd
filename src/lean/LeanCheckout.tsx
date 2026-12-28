// lean/LeanCheckout.tsx
// Checkout for the bag: sign in, delivery address, the final price from the
// backend, then payment on Shopify's page (in a new tab, while this one waits
// on the order page). Only reachable once sales are on (LOOKBOOK in saved.ts).
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { forgetReturn, rememberReturn } from '../utils/returnPath';
import { bag, useBag } from './bag';
import { createCheckout, errorText, getQuote, isSignedOut, type Address, type Quote, type Services } from './checkout';
import { POLICY_PATH, RETURNS_SHORT } from './delivery';
import { LeanFooter } from './LeanFooter';
import { LeanHeader } from './LeanHeader';
import { COUNTRIES, chooseCountry, useCountry } from './market';
import { formatPrice, sized } from './shopData';
import './lean.css';

const FIELD = 'w-full bg-white/60 border border-plum/30 px-4 py-3.5 text-[16px] placeholder:text-plum/40 focus:outline-none focus:border-plum mt-2';

const US_STATES =
    'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
// Addresses there usually carry a province or county
const WITH_PROVINCE = ['IT', 'ES', 'IE', 'PT', 'RO'];

const EMPTY = { email: '', firstName: '', lastName: '', phone: '', address1: '', city: '', provinceCode: '', zip: '' };

export function LeanCheckout() {
    const { isAuthenticated, loading, user } = useAuth();
    const navigate = useNavigate();
    const country = useCountry();
    const { lines } = useBag();

    const [form, setForm] = useState(EMPTY);
    const [services, setServices] = useState<Services>({});
    const [priced, setPriced] = useState<{ key: string; quote: Quote } | null>(null);
    const [busy, setBusy] = useState<'quote' | 'pay' | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        document.title = 'Checkout · MUSED 852';
        bag.close();
        return () => {
            document.title = 'MUSED 852 · A powerhouse for rising brands';
        };
    }, []);

    useEffect(() => {
        if (isAuthenticated) forgetReturn();
    }, [isAuthenticated]);

    // Start from what the account knows
    useEffect(() => {
        if (!user) return;
        const [first, ...rest] = (user.name || '').split(' ');
        setForm((f) => ({
            ...f,
            email: f.email || user.email || '',
            firstName: f.firstName || first || '',
            lastName: f.lastName || rest.join(' '),
            phone: f.phone || user.phone || '',
        }));
    }, [user]);

    const address: Address = {
        ...form,
        provinceCode: country === 'US' || WITH_PROVINCE.includes(country) ? form.provinceCode : '',
        countryCode: country,
    };
    // A price only counts for the exact bag and address it was worked out for
    const keyOf = (s: Services) => JSON.stringify([lines.map((l) => [l.variantId, l.quantity]), address, s]);
    const key = keyOf(services);
    const latestKey = useRef(key);
    useEffect(() => {
        latestKey.current = key;
    }, [key]);
    const quote = priced?.key === key ? priced.quote : null;

    const failed = (err: unknown) => {
        if (isSignedOut(err)) {
            rememberReturn('/checkout');
            navigate('/login', { state: { from: '/checkout', message: 'Please sign in again to finish your order.' } });
            return;
        }
        setError(errorText(err));
    };

    const price = async (picked = services) => {
        const forKey = keyOf(picked);
        latestKey.current = forKey;
        setError('');
        setBusy('quote');
        try {
            const q = await getQuote(lines, address, picked);
            if (latestKey.current === forKey) setPriced({ key: forKey, quote: q });
        } catch (err) {
            failed(err);
        } finally {
            setBusy(null);
        }
    };

    const pick = (brandKey: string, service: string) => {
        const next = { ...services, [brandKey]: service };
        setServices(next);
        price(next);
    };

    const pay = async () => {
        setError('');
        setBusy('pay');
        // Opened inside the click so popup blockers allow it
        const tab = window.open('', '_blank');
        try {
            const { checkoutUrl, orderRef } = await createCheckout(lines, address, services);
            if (tab && orderRef) {
                tab.location.href = checkoutUrl;
                navigate(`/order-confirmation/${orderRef}`);
            } else {
                tab?.close();
                window.location.href = checkoutUrl;
            }
        } catch (err) {
            tab?.close();
            setPriced(null); // the bag or the prices changed: work it out again
            failed(err);
            setBusy(null);
        }
    };

    const field = (name: keyof typeof EMPTY, label: string, autoComplete: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
        <label className="block">
            <span className="lean-label text-[10px] opacity-70">{label}</span>
            <input
                name={name}
                type="text"
                required
                value={form[name]}
                onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))}
                autoComplete={autoComplete}
                disabled={busy === 'pay'}
                className={FIELD}
                {...extra}
            />
        </label>
    );

    const money = (n: string) => formatPrice(n, quote?.currency ?? 'USD');
    const lineBlocked = (id: string) => quote?.blocked.find((b) => b.variantId === id);
    const signIn = { from: '/checkout' };

    return (
        <div className="lean min-h-screen flex flex-col">
            <LeanHeader />
            <main className="flex-1 mx-auto w-full max-w-[1100px] px-5 md:px-6 py-10 md:py-14">
                <h1 className="lean-display text-[40px] md:text-[56px] leading-[1.02]">Checkout</h1>

                {lines.length === 0 ? (
                    <div className="py-14">
                        <p className="text-[17px]">Your bag is empty.</p>
                        <Link to="/wardrobe" className="lean-btn lean-btn-solid mt-6">Find your next obsession</Link>
                    </div>
                ) : loading ? null : !isAuthenticated ? (
                    <div className="py-10 max-w-xl">
                        <p className="text-[17px] leading-relaxed">Sign in to finish your order and follow it afterwards. Your bag is saved.</p>
                        <div className="flex flex-wrap gap-3 mt-7" onClick={() => rememberReturn('/checkout')}>
                            <Link to="/login" state={signIn} className="lean-btn lean-btn-solid">Sign in</Link>
                            <Link to="/signup" state={signIn} className="lean-btn lean-btn-line">Create an account</Link>
                        </div>
                    </div>
                ) : (
                    <div className="mt-9 grid gap-12 md:grid-cols-2">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                price();
                            }}
                            className="space-y-5"
                        >
                            <h2 className="lean-display text-[26px]">Delivery</h2>
                            {field('email', 'Email', 'email', { type: 'email' })}
                            <div className="grid grid-cols-2 gap-4">
                                {field('firstName', 'First name', 'given-name')}
                                {field('lastName', 'Last name', 'family-name')}
                            </div>
                            <label className="block">
                                <span className="lean-label text-[10px] opacity-70">Country</span>
                                <select
                                    value={country}
                                    onChange={(e) => {
                                        chooseCountry(e.target.value);
                                        setForm((f) => ({ ...f, provinceCode: '' }));
                                    }}
                                    disabled={busy === 'pay'}
                                    autoComplete="country"
                                    className={FIELD}
                                >
                                    {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                                </select>
                            </label>
                            {field('address1', 'Street address', 'street-address')}
                            <div className="grid grid-cols-2 gap-4">
                                {field('city', 'City', 'address-level2')}
                                {field('zip', country === 'US' ? 'ZIP code' : 'Postcode', 'postal-code')}
                            </div>
                            {country === 'US' ? (
                                <label className="block">
                                    <span className="lean-label text-[10px] opacity-70">State</span>
                                    <select
                                        required
                                        value={form.provinceCode}
                                        onChange={(e) => setForm((f) => ({ ...f, provinceCode: e.target.value }))}
                                        disabled={busy === 'pay'}
                                        autoComplete="address-level1"
                                        className={FIELD}
                                    >
                                        <option value="">Choose a state</option>
                                        {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </label>
                            ) : (
                                WITH_PROVINCE.includes(country) &&
                                field('provinceCode', 'Province or county', 'address-level1')
                            )}
                            {field('phone', 'Phone, for the carrier (optional)', 'tel', { type: 'tel', required: false })}
                            {!quote && (
                                <button type="submit" disabled={!!busy} className="lean-btn lean-btn-solid w-full justify-center py-4 disabled:opacity-60">
                                    {busy === 'quote' ? 'Working it out…' : 'See the final price'}
                                </button>
                            )}
                        </form>

                        <section aria-label="Your order">
                            <h2 className="lean-display text-[26px]">Your order</h2>
                            <ul className="mt-4 divide-y divide-plum/10 border-y border-plum/15">
                                {lines.map((l) => (
                                    <li key={l.variantId} className="flex gap-4 py-4">
                                        {l.image && <img src={sized(l.image, 200)} alt="" className="w-16 aspect-[3/4] object-cover bg-[#F5F2ED]" />}
                                        <div className="min-w-0 flex-1">
                                            {l.vendor && <p className="lean-label text-[9px] opacity-60">Designed by {l.vendor}</p>}
                                            <p className="lean-display text-[17px] leading-snug mt-0.5">{l.title}</p>
                                            <p className="text-[13px] opacity-70 mt-0.5">{[l.variantTitle, `Quantity ${l.quantity}`].filter(Boolean).join(' · ')}</p>
                                            {lineBlocked(l.variantId) && <p role="alert" className="text-[13px] mt-1 font-bold">{lineBlocked(l.variantId)?.message}</p>}
                                            <div className="flex gap-4 mt-1 text-[12px]">
                                                {l.quantity > 1 && (
                                                    <button type="button" disabled={!!busy} onClick={() => bag.setQuantity(l.variantId, l.quantity - 1)} className="underline underline-offset-2 opacity-70">
                                                        One less
                                                    </button>
                                                )}
                                                <button type="button" disabled={!!busy} onClick={() => bag.remove(l.variantId)} className="underline underline-offset-2 opacity-70">
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            {!quote ? (
                                <p className="text-[14px] mt-5 opacity-75">
                                    {busy === 'quote' ? 'Working out your final price…' : 'Add your address to see the final price, with shipping and any fees.'}
                                </p>
                            ) : (
                                <>
                                    {quote.blocked.filter((b) => !b.variantId).map((b) => (
                                        <p key={b.vendor + b.reason} role="alert" className="text-[14px] mt-4 font-bold">{b.message}</p>
                                    ))}
                                    {quote.brandShipping.map((b) => (
                                        <fieldset key={b.brandKey} disabled={!!busy} className="mt-5 text-[14px]">
                                            <legend className="lean-label text-[9px] opacity-60">Delivery from {b.vendor}</legend>
                                            {b.choices.map((c) => (
                                                <label key={c.service} className="flex justify-between gap-4 mt-2">
                                                    <span>
                                                        {b.choices.length > 1 && (
                                                            <input type="radio" name={b.brandKey} checked={b.service === c.service} onChange={() => pick(b.brandKey, c.service)} className="mr-2 accent-[#5B1B3A]" />
                                                        )}
                                                        {c.title}
                                                        {c.transit && <span className="opacity-60"> · {c.transit}</span>}
                                                    </span>
                                                    <span>{Number(c.amount) === 0 ? 'Free' : money(c.amount)}</span>
                                                </label>
                                            ))}
                                            {b.dutiesNotice && <p className="text-[13px] mt-2">{b.dutiesNotice}</p>}
                                        </fieldset>
                                    ))}
                                    <dl className="mt-6 pt-5 border-t border-plum/15 text-[14px] space-y-1.5">
                                        <div className="flex justify-between"><dt>Pieces</dt><dd>{money(quote.subtotal)}</dd></div>
                                        <div className="flex justify-between"><dt>Shipping</dt><dd>{Number(quote.shipping) === 0 ? 'Free' : money(quote.shipping)}</dd></div>
                                        {Number(quote.importFees) > 0 && <div className="flex justify-between"><dt>EU import fee</dt><dd>{money(quote.importFees)}</dd></div>}
                                        <div className="flex justify-between text-[19px] pt-2"><dt>Total</dt><dd>{money(quote.total)}</dd></div>
                                        {Number(quote.tax) > 0 && <div className="flex justify-between opacity-70 text-[13px]"><dt>Includes VAT</dt><dd>{money(quote.tax)}</dd></div>}
                                    </dl>
                                    <button type="button" onClick={pay} disabled={!!busy || quote.blocked.length > 0} className="lean-btn lean-btn-solid w-full justify-center mt-6 py-4 disabled:opacity-60 disabled:cursor-not-allowed">
                                        {busy === 'pay' ? 'Opening the payment page…' : 'Continue to payment'}
                                    </button>
                                </>
                            )}
                            {error && <p role="alert" className="text-[14px] mt-4 font-bold">{error}</p>}
                            <p className="text-[13px] mt-5 opacity-75 leading-relaxed">
                                Your contract is with MUSED 852 LLC. Your pieces are shipped for us by the brands that made them. By paying you accept our{' '}
                                <Link to="/terms" className="underline underline-offset-2">Terms</Link>. {RETURNS_SHORT}{' '}
                                <Link to={POLICY_PATH} className="underline underline-offset-2">Shipping &amp; returns</Link>
                            </p>
                        </section>
                    </div>
                )}
            </main>
            <LeanFooter />
        </div>
    );
}
