// components/ShopifyTest.tsx
// Test page: list Shopify products, build a cart, get shipping rates, pay.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CreditCard, Loader2, MapPin, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { getCountry } from '../lean/market';
import { Header } from './Header';
import { Footer } from './Footer';
import { useAuth } from '../hooks/useAuth';

const API_URL = import.meta.env.VITE_API_URL?.replace('/auth', '') || 'https://mused-backend.onrender.com/api';

interface Variant {
    id: string;
    title: string;
    price: string;
    availableForSale: boolean;
}

interface ShipsFrom {
    name: string;
    city: string | null;
    countryCode: string | null;
}

interface Product {
    id: string;
    title: string;
    handle: string;
    vendor: string | null;
    shipsFrom: ShipsFrom[];
    image: { url: string; altText?: string | null } | null;
    variants: Variant[];
}

interface CartLine {
    variantId: string;
    title: string;
    price: number;
    quantity: number;
    vendor: string | null;
    shipsFrom: ShipsFrom[];
}

// "Warehouse A · Hong Kong, HK"
const describeLocation = (l: ShipsFrom) =>
    [l.name, [l.city, l.countryCode].filter(Boolean).join(', ')].filter(Boolean).join(' · ');

// The countries we ship to: the United Kingdom, the United States and the
// European Union (one entry per country: Shopify needs a real country for the
// address, and VAT differs by country).
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
const EU_SHIPPING = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'MC'];
const MAIN_COUNTRIES = [
    { code: 'GB', name: 'United Kingdom' },
    { code: 'US', name: 'United States' }
];
const EUROPE = EU_SHIPPING.map(code => ({ code, name: regionNames.of(code) || code })).sort((x, y) => x.name.localeCompare(y.name));
const SHIP_TO = new Set([...MAIN_COUNTRIES, ...EUROPE].map(c => c.code));

// The <option>s for a country picker: UK, US, then Europe as a group
function CountryOptions() {
    return (
        <>
            {MAIN_COUNTRIES.map(c => (
                <option key={c.code} value={c.code}>
                    {c.name}
                </option>
            ))}
            <optgroup label="Europe">
                {EUROPE.map(c => (
                    <option key={c.code} value={c.code}>
                        {c.name}
                    </option>
                ))}
            </optgroup>
        </>
    );
}

// The price a product card shows: the piece delivered to the chosen country
// (piece + shipping + import fee, with VAT), from POST /api/prices/delivered.
// The checkout breaks the same amount down.
interface DeliveredPrice {
    ok: boolean;
    reason?: 'no_profile' | 'not_shipping';
    total?: number;
    product?: number;
    shipping?: number;
    importFee?: number;
    freeShipping?: boolean;
    dutiesNotice?: string | null;
    ukMinimum?: boolean;
    message?: string | null;
}

// Country to show prices for before the shopper picks one: the region in the
// browser's language setting (en-GB -> GB, fr-FR -> FR) if we ship there,
// otherwise the US
function guessCountry(): string {
    for (const tag of navigator.languages ?? [navigator.language]) {
        const region = tag?.split('-')[1]?.toUpperCase();
        if (region && SHIP_TO.has(region)) return region;
    }
    return 'US';
}

interface Rate {
    handle: string;
    title: string;
    amount: string;
    currencyCode: string;
}

// One shipping service a brand offers (e.g. Yasoli: Standard or Express).
interface ServiceChoice {
    service: string;        // service name, sent back to pick it
    title: string;          // what to show ("Complimentary Shipping" once free)
    amount: string;
    free: boolean;
    transit: string | null;
}

// One brand parcel, priced by services/shippingProfiles.js (quoteParcel).
interface BrandShipping {
    vendor: string;
    brandKey: string;
    zone: string;
    service: string;        // the service currently priced
    title: string;
    amount: string;
    transit: string | null;
    choices: ServiceChoice[];
    importFee: { title: string; amount: string; hsCodes: number } | null;
    vat: { scheme: string; rate: number; amount: string; added: boolean } | null;
    dutiesNotice: string | null;
}

interface Quote {
    diagnosis?: 'province' | 'address' | 'zone' | null;
    ratesExpected?: boolean;
    // uk_minimum: UK parcel of £135 or less. not_shipping: brand off for this country.
    // no_profile: brand has no shipping rules yet.
    blocked?: { vendor: string; reason: 'uk_minimum' | 'not_shipping' | 'no_profile'; message: string }[];
    brandShipping?: BrandShipping[];
    notices?: string[];     // distinct duties notices across the parcels
    currency: string;
    subtotal: string;
    shipping: string;
    importFees?: string;    // sum of the "EU import fee" lines
    tax: string;
    total: string;
    rates: Rate[];
}

// Fills in anything the backend left out, so an older backend (or a missing
// field) can never crash the page. Older backends send brandShipping without
// choices / brandKey / importFee / vat / dutiesNotice.
const normalizeQuote = (raw: Partial<Quote> | null | undefined): Quote => {
    const q = raw || {};
    return {
        diagnosis: q.diagnosis ?? null,
        ratesExpected: !!q.ratesExpected,
        blocked: Array.isArray(q.blocked) ? q.blocked : [],
        notices: Array.isArray(q.notices) ? q.notices : [],
        brandShipping: (Array.isArray(q.brandShipping) ? q.brandShipping : []).map(b => ({
            vendor: b.vendor ?? '',
            brandKey: b.brandKey ?? b.vendor ?? '',
            zone: b.zone ?? '',
            service: b.service ?? b.title ?? '',
            title: b.title ?? '',
            amount: String(b.amount ?? '0'),
            transit: b.transit ?? null,
            choices: Array.isArray(b.choices) ? b.choices : [],
            importFee: b.importFee ?? null,
            vat: b.vat ?? null,
            dutiesNotice: b.dutiesNotice ?? null
        })),
        currency: q.currency || 'USD',
        subtotal: String(q.subtotal ?? '0'),
        shipping: String(q.shipping ?? '0'),
        importFees: String(q.importFees ?? '0'),
        tax: String(q.tax ?? '0'),
        total: String(q.total ?? '0'),
        rates: Array.isArray(q.rates) ? q.rates : []
    };
};

// Brands that ship duties unpaid (DDU): the customer pays import duties and
// taxes on delivery, so checkout must say so. Used only when the backend sends
// no dutiesNotice of its own for that brand. Keys are the brand name in lower case.
const DDU_NOTICE = 'Import duties and taxes are not included and are paid by you on delivery.';
const EU_COUNTRIES = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'MC'];
const DDU_BRANDS: Record<string, { us: boolean; uk: boolean; euOver150: boolean }> = {
    yasoli: { us: true, uk: true, euOver150: true },   // Brazil, DDU confirmed 19 Dec
    kimooncho: { us: true, uk: true, euOver150: false }, // Italy (EU to EU has no customs), DDU accepted 19 Dec
    // EU orders over €150 are DDU for every brand outside the EU (decided 21 Dec)
    sessa: { us: false, uk: false, euOver150: true },
    'maela co.': { us: false, uk: false, euOver150: true },
    'riide studio': { us: false, uk: false, euOver150: true },
    riide: { us: false, uk: false, euOver150: true }
};
const dduNotice = (b: BrandShipping, country: string, quoteTax: string): string | null => {
    const rule = DDU_BRANDS[(b.vendor || b.brandKey).trim().toLowerCase()];
    if (!rule) return null;
    const c = country.trim().toUpperCase();
    if (c === 'US') return rule.us ? DDU_NOTICE : null;
    if (c === 'GB') return rule.uk ? DDU_NOTICE : null;
    // EU: no VAT collected at checkout means the parcel is over €150 (no IOSS),
    // so VAT and duty are due at the door
    if (rule.euOver150 && EU_COUNTRIES.includes(c)) {
        const vatCollected = b.vat ? Number(b.vat.amount) > 0 : Number(quoteTax) > 0;
        return vatCollected ? null : DDU_NOTICE;
    }
    return null;
};

const emptyForm = {
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    address1: '',
    city: '',
    provinceCode: '',
    zip: '',
    countryCode: ''
};

// Optional: set VITE_CONTACT_EMAIL to turn "contact us" into a mailto link.
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL as string | undefined;

// After payment, Shopify's "Continue shopping" opens the Shopify store's home
// page. The MUSED redirect theme sends it on to /order-confirmation/<orderRef>,
// but only if it knows the order. So before checkout we pass through the store
// once with the order in the #fragment; the theme saves it and goes straight on
// to the checkout.
// Turn on with VITE_SHOPIFY_ORDER_HANDOFF=true ONLY once the redirect theme
// v1.1 is published: without it, this link would stop at the store's home page.
const ORDER_HANDOFF = import.meta.env.VITE_SHOPIFY_ORDER_HANDOFF === 'true';

const checkoutLink = (checkoutUrl: string, orderRef?: string) => {
    if (!ORDER_HANDOFF || !orderRef) return checkoutUrl;
    try {
        const url = new URL(checkoutUrl);
        return `${url.origin}/#mused_order=${encodeURIComponent(orderRef)}&mused_next=${encodeURIComponent(url.pathname + url.search)}`;
    } catch {
        return checkoutUrl;
    }
};

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

const errMsg = (err: unknown) =>
    axios.isAxiosError(err)
        ? err.response?.data?.message || err.message
        : 'Something went wrong';

const inputClasses =
    'w-full rounded-2xl border border-plum-dark/15 bg-white px-4 py-2.5 text-sm text-plum-dark placeholder-plum/30 transition-colors focus:border-plum-dark/40 focus:outline-none focus:ring-2 focus:ring-plum-dark/10';

export function ShopifyTest() {
    const { isAuthenticated, loading: authLoading, user } = useAuth();
    const navigate = useNavigate();

    const [products, setProducts] = useState<Product[]>([]);
    const [currency, setCurrency] = useState('USD');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [variantChoice, setVariantChoice] = useState<Record<string, string>>({});
    const [cart, setCart] = useState<CartLine[]>([]);
    // Start from the country the shop prices were shown for
    const [form, setForm] = useState(() => ({
        ...emptyForm,
        countryCode: SHIP_TO.has(getCountry()) ? getCountry() : emptyForm.countryCode
    }));

    const [quote, setQuote] = useState<Quote | null>(null);
    const [selectedRate, setSelectedRate] = useState('');
    // Service picked per brand ({ yasoli: 'Express Shipping' }). Empty = cheapest.
    const [brandServices, setBrandServices] = useState<Record<string, string>>({});
    const [quoting, setQuoting] = useState(false);
    const [paying, setPaying] = useState(false);
    const [checkoutError, setCheckoutError] = useState('');

    // Card prices are for the shipping country, or a guess until one is picked
    const [guessedCountry] = useState(guessCountry);
    const country = SHIP_TO.has(form.countryCode) ? form.countryCode : guessedCountry;
    const [prices, setPrices] = useState<{ country: string; currency?: string; map: Record<string, DeliveredPrice> } | null>(null);

    useEffect(() => {
        if (!authLoading && !isAuthenticated) navigate('/login');
    }, [authLoading, isAuthenticated, navigate]);

    // Prefill email / name from the logged-in user
    useEffect(() => {
        if (!user) return;
        const [first, ...rest] = (user.name || '').split(' ');
        setForm(f => ({
            ...f,
            email: f.email || user.email || '',
            firstName: f.firstName || first || '',
            lastName: f.lastName || rest.join(' '),
            phone: f.phone || user.phone || ''
        }));
    }, [user]);

    useEffect(() => {
        if (!isAuthenticated) return;
        axios
            .get(`${API_URL}/shopify/products`)
            .then(res => {
                setProducts(res.data.products);
                setCurrency(res.data.currency);
            })
            .catch(err => setError(errMsg(err)))
            .finally(() => setLoading(false));
    }, [isAuthenticated]);

    // Delivered prices for every variant, again whenever the country changes.
    // State only changes once the answer arrives; a newer country cancels it.
    useEffect(() => {
        if (!products.length || !country) return;
        let cancelled = false;
        const items = products.flatMap(p => p.variants.map(v => ({ id: v.id, vendor: p.vendor ?? '', price: Number(v.price) })));
        axios
            .post(`${API_URL}/prices/delivered`, { country, items })
            .then(res => {
                if (!cancelled) setPrices({ country, currency: res.data.data.currency, map: res.data.data.prices });
            })
            .catch(() => {
                // Couldn't load: the cards fall back to the plain price
                if (!cancelled) setPrices({ country, map: {} });
            });
        return () => {
            cancelled = true;
        };
    }, [products, country]);
    const priceMap = prices?.country === country ? prices.map : null;
    // Delivered prices come in the customer's currency (EUR, GBP or USD)
    const priceCurrency = (priceMap && prices?.currency) || currency;
    const pricesLoading = products.length > 0 && !priceMap;
    // What a cart line costs per piece, as on its card
    const shownPrice = (l: CartLine) => {
        const p = priceMap?.[l.variantId];
        return p?.ok && p.total !== undefined ? p.total : l.price;
    };

    const money = (amount: string | number, cur = currency) =>
        new Intl.NumberFormat(undefined, { style: 'currency', currency: cur }).format(Number(amount));

    const resetQuote = () => {
        setQuote(null);
        setSelectedRate('');
        setBrandServices({});
    };

    // The card prices added up. Several pieces from one brand share one
    // shipping, so checkout can come to less than this, never more.
    const cartSubtotal = useMemo(
        () => cart.reduce((sum, l) => {
            const p = priceMap?.[l.variantId];
            if (p?.ok && p.total !== undefined) return sum + p.total * l.quantity;
            // No delivered price: the plain price is in the shop's currency, so
            // it can only be added when that's also the customer's
            return priceCurrency === currency ? sum + l.price * l.quantity : sum;
        }, 0),
        [cart, priceMap, priceCurrency, currency]
    );
    const allCartPriced = cart.length > 0 && cart.every(l => priceMap?.[l.variantId]?.ok);

    const addToCart = (product: Product) => {
        const variantId = variantChoice[product.id] || product.variants[0]?.id;
        const variant = product.variants.find(v => v.id === variantId);
        if (!variant) return;

        const title =
            variant.title === 'Default Title' ? product.title : `${product.title} — ${variant.title}`;

        setCart(prev => {
            const existing = prev.find(l => l.variantId === variant.id);
            if (existing) {
                return prev.map(l =>
                    l.variantId === variant.id ? { ...l, quantity: Math.min(l.quantity + 1, 10) } : l
                );
            }
            return [
                ...prev,
                {
                    variantId: variant.id,
                    title,
                    price: Number(variant.price),
                    quantity: 1,
                    vendor: product.vendor,
                    shipsFrom: product.shipsFrom
                }
            ];
        });
        resetQuote();
    };

    const changeQty = (variantId: string, delta: number) => {
        setCart(prev =>
            prev
                .map(l =>
                    l.variantId === variantId
                        ? { ...l, quantity: Math.min(l.quantity + delta, 10) }
                        : l
                )
                .filter(l => l.quantity > 0)
        );
        resetQuote();
    };

    const removeLine = (variantId: string) => {
        setCart(prev => prev.filter(l => l.variantId !== variantId));
        resetQuote();
    };

    const handleField = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm(f => ({ ...f, [e.target.name]: e.target.value }));
        resetQuote();
    };

    const requestBody = (services = brandServices) => ({
        items: cart.map(l => ({ variantId: l.variantId, quantity: l.quantity })),
        brandServices: services,
        email: form.email,
        address: {
            firstName: form.firstName,
            lastName: form.lastName,
            phone: form.phone,
            address1: form.address1,
            city: form.city,
            provinceCode: form.provinceCode,
            zip: form.zip,
            countryCode: form.countryCode
        }
    });

    const formValid =
        cart.length > 0 &&
        form.email.trim() &&
        form.firstName.trim() &&
        form.lastName.trim() &&
        form.address1.trim() &&
        form.city.trim() &&
        form.zip.trim() &&
        SHIP_TO.has(form.countryCode);

    // Prices the cart for the address. Call without a handle to list the
    // shipping options, and again with a handle to price a chosen option.
    // Rates are identified by title: Shopify's handles change on every request.
    const getQuote = async (rate?: Rate, services = brandServices) => {
        setCheckoutError('');
        setQuoting(true);
        try {
            const res = await axios.post(
                `${API_URL}/shopify/shipping-rates`,
                { ...requestBody(services), shippingRateHandle: rate?.handle, shippingRateTitle: rate?.title },
                { headers: authHeader() }
            );
            const q = normalizeQuote(res.data.quote);
            // Keep the earlier option list if Shopify omits it on the second pass
            setQuote(prev => ({ ...q, rates: q.rates.length ? q.rates : prev?.rates ?? [] }));
            if (rate) setSelectedRate(rate.title);
        } catch (err) {
            setCheckoutError(errMsg(err));
        } finally {
            setQuoting(false);
        }
    };

    // A brand's service changed (e.g. Standard -> Express): price it again,
    // keeping the Shopify rate already chosen for brands without a profile.
    const pickService = (brandKey: string, service: string) => {
        const next = { ...brandServices, [brandKey]: service };
        setBrandServices(next);
        const chosen = quote?.rates.find(r => r.title === selectedRate);
        getQuote(chosen, next);
    };

    const pay = async () => {
        setCheckoutError('');
        setPaying(true);
        // Opened inside the click so popup blockers allow it; filled in once the link exists.
        const payTab = window.open('', '_blank');
        try {
            const chosen = quote?.rates.find(r => r.title === selectedRate);
            const res = await axios.post(
                `${API_URL}/shopify/checkout`,
                {
                    ...requestBody(),
                    shippingRateHandle: chosen?.handle,
                    shippingRateTitle: chosen?.title
                },
                { headers: authHeader() }
            );
            const { checkoutUrl, orderRef } = res.data;
            if (payTab && orderRef) {
                // Shopify's payment page opens in the new tab; this tab waits on our confirmation page.
                payTab.location.href = checkoutLink(checkoutUrl, orderRef);
                navigate(`/order-confirmation/${orderRef}`);
            } else {
                payTab?.close();
                window.location.href = checkoutLink(checkoutUrl, orderRef);
            }
        } catch (err) {
            payTab?.close();
            setCheckoutError(errMsg(err));
            setPaying(false);
        }
    };

    if (authLoading || !isAuthenticated) return null;

    const canPay =
        !!quote &&
        !quote.blocked?.length &&
        (!quote.ratesExpected || quote.rates.length === 0 || !!selectedRate) &&
        !paying;

    return (
        <div className="font-sans">
            <Header />
            <main className="min-h-screen bg-white pb-12 pt-28 md:pt-32">
                <div className="container mx-auto max-w-7xl px-4">
                    <div className="mb-8 text-center">
                        <span className="text-xs uppercase tracking-label text-plum/40">Test</span>
                        <h1 className="mt-1 font-kaldera text-4xl text-plum-dark">Shopify checkout test</h1>
                        <p className="mx-auto mt-2 max-w-xl text-sm text-plum/60">
                            Pick products, enter an address, get shipping rates, then pay on Shopify's hosted page.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 rounded-2xl border border-[#C9614E]/25 bg-[#C9614E]/8 p-4 text-sm text-[#C9614E]">
                            {error}
                        </div>
                    )}

                    <div className="grid gap-8 lg:grid-cols-3">
                        {/* ── Products ── */}
                        <section className="lg:col-span-2">
                            <label className="mb-5 flex flex-wrap items-center gap-2 text-sm text-plum/70">
                                <span>Prices include delivery to</span>
                                <select
                                    value={country}
                                    onChange={e => {
                                        setForm(f => ({ ...f, countryCode: e.target.value }));
                                        resetQuote();
                                    }}
                                    className="rounded-full border border-plum-dark/15 bg-white px-3 py-1.5 text-sm text-plum-dark focus:outline-none focus:ring-2 focus:ring-plum-dark/10"
                                >
                                    <CountryOptions />
                                </select>
                            </label>
                            {loading ? (
                                <div className="py-16 text-center">
                                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-plum-dark" />
                                </div>
                            ) : products.length === 0 && !error ? (
                                <p className="py-16 text-center text-plum/60">No active products found.</p>
                            ) : (
                                <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
                                    {products.map(product => {
                                        const selected =
                                            product.variants.find(v => v.id === variantChoice[product.id]) ||
                                            product.variants[0];
                                        return (
                                            <div key={product.id}>
                                                <div className="aspect-[3/4] w-full overflow-hidden rounded-2xl bg-plum-dark/5">
                                                    {product.image ? (
                                                        <img
                                                            src={product.image.url}
                                                            alt={product.image.altText || product.title}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center">
                                                            <ShoppingBag size={36} className="text-plum-dark/20" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="pt-3">
                                                    {product.vendor && (
                                                        <p className="text-[11px] uppercase tracking-label text-plum/50">
                                                            {product.vendor}
                                                        </p>
                                                    )}
                                                    <h3 className="font-kaldera text-base text-plum-dark">{product.title}</h3>
                                                    {selected && (
                                                        <CardPrice
                                                            base={Number(selected.price)}
                                                            preview={priceMap?.[selected.id]}
                                                            loading={pricesLoading}
                                                            money={money}
                                                            currency={priceCurrency}
                                                        />
                                                    )}
                                                    {product.shipsFrom.length > 0 && (
                                                        <p className="mt-0.5 flex items-start gap-1 text-xs text-plum/50">
                                                            <MapPin size={12} className="mt-0.5 shrink-0" />
                                                            <span>Ships from {product.shipsFrom.map(describeLocation).join(' / ')}</span>
                                                        </p>
                                                    )}

                                                    {product.variants.length > 1 && (
                                                        <select
                                                            value={selected?.id}
                                                            onChange={e =>
                                                                setVariantChoice(c => ({ ...c, [product.id]: e.target.value }))
                                                            }
                                                            className={`${inputClasses} mt-2`}
                                                        >
                                                            {product.variants.map(v => (
                                                                <option key={v.id} value={v.id} disabled={!v.availableForSale}>
                                                                    {v.title}
                                                                    {!v.availableForSale ? ' (sold out)' : ''}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    )}

                                                    <button
                                                        onClick={() => addToCart(product)}
                                                        disabled={!selected?.availableForSale}
                                                        className="mt-2 w-full rounded-full bg-plum-dark py-2.5 text-sm text-cream transition-colors hover:bg-plum-dark/90 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        {selected?.availableForSale ? 'Add to cart' : 'Sold out'}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        {/* ── Cart + checkout ── */}
                        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
                            <div className="rounded-[1.75rem] border border-plum-dark/10 p-5">
                                <h2 className="mb-3 flex items-center gap-2 font-kaldera text-xl text-plum-dark">
                                    <ShoppingBag size={18} /> Cart
                                </h2>

                                {cart.length === 0 ? (
                                    <p className="text-sm text-plum/50">Your cart is empty.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {cart.map(line => (
                                            <div key={line.variantId} className="flex items-center justify-between gap-3 text-sm">
                                                <div className="min-w-0">
                                                    <p className="truncate text-plum-dark">{line.title}</p>
                                                    <p className="text-xs text-plum/50">
                                                        {money(shownPrice(line), priceMap?.[line.variantId]?.ok ? priceCurrency : currency)}
                                                        {priceMap?.[line.variantId]?.ok && ' · delivery included'}
                                                    </p>
                                                    {(line.vendor || line.shipsFrom.length > 0) && (
                                                        <p className="text-xs text-plum/40">
                                                            {[line.vendor, line.shipsFrom.map(describeLocation).join(' / ')]
                                                                .filter(Boolean)
                                                                .join(' — ')}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    <button
                                                        onClick={() => changeQty(line.variantId, -1)}
                                                        className="flex h-7 w-7 items-center justify-center rounded-full border border-plum-dark/15 hover:bg-plum-dark/5"
                                                        aria-label="Decrease"
                                                    >
                                                        <Minus size={13} />
                                                    </button>
                                                    <span className="w-5 text-center">{line.quantity}</span>
                                                    <button
                                                        onClick={() => changeQty(line.variantId, 1)}
                                                        className="flex h-7 w-7 items-center justify-center rounded-full border border-plum-dark/15 hover:bg-plum-dark/5"
                                                        aria-label="Increase"
                                                    >
                                                        <Plus size={13} />
                                                    </button>
                                                    <button
                                                        onClick={() => removeLine(line.variantId)}
                                                        className="ml-1 text-plum/40 hover:text-[#C9614E]"
                                                        aria-label="Remove"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                        <div className="flex justify-between border-t border-plum-dark/10 pt-3 text-sm text-plum-dark">
                                            <span>Estimated total</span>
                                            <span>{money(cartSubtotal, priceCurrency)}</span>
                                        </div>
                                        {allCartPriced && (
                                            <p className="text-xs text-plum/50">Delivery included. Get shipping rates below for the breakdown.</p>
                                        )}
                                    </div>
                                )}
                            </div>

                            {cart.length > 0 && (
                                <div className="space-y-3 rounded-[1.75rem] border border-plum-dark/10 p-5">
                                    <h2 className="flex items-center gap-2 font-kaldera text-xl text-plum-dark">
                                        <Truck size={18} /> Shipping
                                    </h2>

                                    <input name="email" type="email" value={form.email} onChange={handleField} placeholder="Email" className={inputClasses} />
                                    <div className="grid grid-cols-2 gap-2">
                                        <input name="firstName" value={form.firstName} onChange={handleField} placeholder="First name" className={inputClasses} />
                                        <input name="lastName" value={form.lastName} onChange={handleField} placeholder="Last name" className={inputClasses} />
                                    </div>
                                    <input name="phone" value={form.phone} onChange={handleField} placeholder="Phone (optional)" className={inputClasses} />
                                    <input name="address1" value={form.address1} onChange={handleField} placeholder="Street address" className={inputClasses} />
                                    <div className="grid grid-cols-2 gap-2">
                                        <input name="city" value={form.city} onChange={handleField} placeholder="City" className={inputClasses} />
                                        <input name="zip" value={form.zip} onChange={handleField} placeholder="ZIP / Postal code" className={inputClasses} />
                                    </div>
                                    <input name="provinceCode" value={form.provinceCode} onChange={handleField} placeholder="State / province (code or name), e.g. CA, DF, Ontario" className={inputClasses} />
                                    <select name="countryCode" value={form.countryCode} onChange={handleField} className={inputClasses}>
                                        <option value="">Country…</option>
                                        <CountryOptions />
                                    </select>

                                    <button
                                        onClick={() => getQuote()}
                                        disabled={!formValid || quoting}
                                        className="flex w-full items-center justify-center gap-2 rounded-full border border-plum-dark/20 py-2.5 text-sm text-plum-dark transition-colors hover:bg-plum-dark/5 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        {quoting ? <Loader2 size={15} className="animate-spin" /> : <Truck size={15} />}
                                        Get shipping rates
                                    </button>

                                    {quote && (
                                        <div className="space-y-3">
                                            {/* One parcel per brand, priced by services/shippingProfiles.js */}
                                            {quote.brandShipping?.map(b => (
                                                <div
                                                    key={b.brandKey || b.vendor}
                                                    className="space-y-2 rounded-2xl border border-plum-dark/15 px-4 py-2.5 text-sm"
                                                >
                                                    <p className="text-[11px] uppercase tracking-label text-plum/50">
                                                        {b.vendor} · {b.zone}
                                                    </p>

                                                    {/* Shipping: radio list when the brand offers several services */}
                                                    {(b.choices.length > 1 ? b.choices : [b]).map(c => (
                                                        <label
                                                            key={c.service || c.title}
                                                            className={`flex items-start justify-between gap-3 ${b.choices.length > 1 ? 'cursor-pointer' : ''}`}
                                                        >
                                                            <span className="flex items-start gap-2">
                                                                {b.choices.length > 1 && (
                                                                    <input
                                                                        type="radio"
                                                                        name={`service-${b.brandKey}`}
                                                                        checked={b.service === c.service}
                                                                        disabled={quoting}
                                                                        onChange={() => pickService(b.brandKey, c.service)}
                                                                        className="mt-1 accent-[#3D1028]"
                                                                    />
                                                                )}
                                                                <span>
                                                                    <span className="block text-plum-dark">{c.title}</span>
                                                                    {c.transit && (
                                                                        <span className="block text-xs text-plum/50">{c.transit}</span>
                                                                    )}
                                                                </span>
                                                            </span>
                                                            <span className="shrink-0">
                                                                {Number(c.amount) === 0 ? 'Free' : money(c.amount, quote.currency)}
                                                            </span>
                                                        </label>
                                                    ))}

                                                    {/* EU import fee (non-EU brands, parcels of €150 or less) */}
                                                    {b.importFee && (
                                                        <div className="flex justify-between gap-3 text-plum-dark">
                                                            <span>{b.importFee.title}</span>
                                                            <span className="shrink-0">{money(b.importFee.amount, quote.currency)}</span>
                                                        </div>
                                                    )}

                                                    {/* VAT inside this parcel's amounts (not added on top) */}
                                                    {b.vat && Number(b.vat.amount) > 0 && (
                                                        <div className="flex justify-between gap-3 text-xs text-plum/60">
                                                            <span>Includes VAT ({+(b.vat.rate * 100).toFixed(1)}%)</span>
                                                            <span className="shrink-0">{money(b.vat.amount, quote.currency)}</span>
                                                        </div>
                                                    )}

                                                    {(b.dutiesNotice || dduNotice(b, form.countryCode, quote.tax)) && (
                                                        <p className="text-xs text-plum/60">{b.dutiesNotice || dduNotice(b, form.countryCode, quote.tax)}</p>
                                                    )}
                                                </div>
                                            ))}

                                            {quote.blocked?.map(b => (
                                                <p key={`${b.vendor}-${b.reason}`} className="rounded-2xl bg-[#C9614E]/10 p-3 text-xs text-[#C9614E]">
                                                    <span className="font-medium">{b.vendor}: </span>
                                                    {b.message}
                                                    {/* "Contact us" only where we can't sell at all yet; the UK
                                                        minimum is solved by adding more from that brand. */}
                                                    {b.reason !== 'uk_minimum' && (
                                                        <>
                                                            {' '}Please{' '}
                                                            {CONTACT_EMAIL ? (
                                                                <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
                                                                    contact us
                                                                </a>
                                                            ) : (
                                                                'contact us'
                                                            )}{' '}
                                                            and we'll see what we can do.
                                                        </>
                                                    )}
                                                </p>
                                            ))}

                                            {quote.ratesExpected && (quote.rates.length === 0 ? (
                                                <p className="rounded-2xl bg-[#C9A96E]/15 p-3 text-xs text-plum-dark">
                                                    {quote.diagnosis === 'province'
                                                        ? 'Add your state / province. Many countries (Mexico, US, Canada, Australia...) need it before shipping rates can be calculated.'
                                                        : quote.diagnosis === 'address'
                                                            ? 'We ship to this country, but the address details were not accepted. Check the ZIP / postal code format and the other address fields.'
                                                            : quote.diagnosis === 'zone'
                                                                ? "Still no rate for this country and state. Either the state / province isn't valid for this country, or no shipping profile covers it. In Shopify, check the profile each product belongs to: it needs a zone for this country (or Rest of world) and must fulfil from the location where the product is stocked."
                                                                : 'No shipping rates for this destination. Check the address and the products\' shipping profile in Shopify.'}
                                                    {' '}You can still create the checkout without shipping.
                                                </p>
                                            ) : (
                                                <div className="space-y-2">
                                                    {quote.rates.map(rate => (
                                                        <label
                                                            key={rate.title}
                                                            className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-sm transition-colors ${
                                                                selectedRate === rate.title
                                                                    ? 'border-plum-dark bg-plum-dark/5'
                                                                    : 'border-plum-dark/15'
                                                            }`}
                                                        >
                                                            <span className="flex items-center gap-2">
                                                                <input
                                                                    type="radio"
                                                                    name="rate"
                                                                    checked={selectedRate === rate.title}
                                                                    onChange={() => getQuote(rate)}
                                                                    className="accent-[#3D1028]"
                                                                />
                                                                {rate.title}
                                                            </span>
                                                            <span>{money(rate.amount, rate.currencyCode)}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            ))}

                                            <div className="space-y-1 border-t border-plum-dark/10 pt-3 text-sm text-plum-dark">
                                                <div className="flex justify-between"><span>Products</span><span>{money(quote.subtotal, quote.currency)}</span></div>
                                                <div className="flex justify-between"><span>Shipping</span><span>{money(quote.shipping, quote.currency)}</span></div>
                                                {Number(quote.importFees || 0) > 0 && (
                                                    <div className="flex justify-between"><span>EU import fees</span><span>{money(quote.importFees!, quote.currency)}</span></div>
                                                )}
                                                <div className="flex justify-between font-medium"><span>Total</span><span>{money(quote.total, quote.currency)}</span></div>
                                                {/* VAT is already inside the amounts above, so it's not added to the total */}
                                                {Number(quote.tax) > 0 && (
                                                    <div className="flex justify-between text-xs text-plum/60"><span>Includes VAT</span><span>{money(quote.tax, quote.currency)}</span></div>
                                                )}
                                                {/* Pieces from one brand share one shipping: less than the card prices added up */}
                                                {allCartPriced && form.countryCode && quote.currency === priceCurrency && cartSubtotal - Number(quote.total) > 0.009 && (
                                                    <p className="pt-1 text-xs text-plum/60">
                                                        Shipping is charged once per brand, so you pay {money(cartSubtotal - Number(quote.total), quote.currency)} less than the prices shown.
                                                    </p>
                                                )}
                                            </div>

                                            <button
                                                onClick={pay}
                                                disabled={!canPay}
                                                className="flex w-full items-center justify-center gap-2 rounded-full bg-plum-dark py-3 text-sm text-cream transition-colors hover:bg-plum-dark/90 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                {paying ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
                                                {paying ? 'Redirecting…' : 'Pay on Shopify'}
                                            </button>
                                        </div>
                                    )}

                                    {checkoutError && <p className="text-sm text-[#C9614E]">{checkoutError}</p>}
                                </div>
                            )}
                        </aside>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}

// The price on a product card: delivered to the chosen country, with a short
// note on what's included. Falls back to the plain price when there's no
// delivered price (still loading, brand doesn't ship there, no rules yet).
function CardPrice({
                       base, preview, loading, money, currency,
                   }: {
    base: number;
    preview?: DeliveredPrice;
    loading: boolean;
    money: (amount: string | number, currency?: string) => string;
    /** Currency of the delivered price (the plain price is in the shop's) */
    currency: string;
}) {
    if (loading) {
        return <p className="mt-0.5 text-sm text-plum/30">{money(base)}</p>;
    }
    if (!preview?.ok || preview.total === undefined) {
        return (
            <>
                <p className="mt-0.5 text-sm text-plum/60">{money(base)}</p>
                <p className="text-[11px] text-plum/40">
                    {preview?.reason === 'not_shipping' ? preview.message : 'Shipping calculated at checkout'}
                </p>
            </>
        );
    }
    const included = preview.freeShipping
        ? preview.importFee ? 'Free shipping · import fee included' : 'Free shipping'
        : preview.importFee ? 'Shipping & import fee included' : 'Shipping included';
    return (
        <>
            <p className="mt-0.5 text-sm text-plum-dark">{money(preview.total, currency)}</p>
            <p className="text-[11px] text-plum/50">{included}</p>
            {preview.dutiesNotice && <p className="text-[11px] text-plum/40">Import duties paid on delivery</p>}
            {preview.ukMinimum && <p className="text-[11px] text-plum/40">{preview.message}</p>}
        </>
    );
}