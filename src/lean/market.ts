// lean/market.ts
// Where the visitor is shopping from, so every price on the site is the one
// Shopify will charge them: the EU sees its euro prices (VAT included), the UK
// sees pounds (no VAT: MUSED isn't UK-registered yet) and the US dollars. We sell to the US, the UK and the EU only.
// Guessed from the browser's time zone on the first visit, then kept in
// localStorage once the visitor picks a country. Shared through useCountry().
import { useSyncExternalStore } from 'react';

export const EU_COUNTRIES: Record<string, string> = {
    AT: 'Austria', BE: 'Belgium', BG: 'Bulgaria', HR: 'Croatia', CY: 'Cyprus', CZ: 'Czechia',
    DK: 'Denmark', EE: 'Estonia', FI: 'Finland', FR: 'France', DE: 'Germany', GR: 'Greece',
    HU: 'Hungary', IE: 'Ireland', IT: 'Italy', LV: 'Latvia', LT: 'Lithuania', LU: 'Luxembourg',
    MT: 'Malta', MC: 'Monaco', NL: 'Netherlands', PL: 'Poland', PT: 'Portugal', RO: 'Romania',
    SK: 'Slovakia', SI: 'Slovenia', ES: 'Spain', SE: 'Sweden',
};

/** Every country we ship to, for the "Shipping to" choice */
export const COUNTRIES: { code: string; name: string }[] = [
    { code: 'US', name: 'United States' },
    { code: 'GB', name: 'United Kingdom' },
    ...Object.entries(EU_COUNTRIES)
        .map(([code, name]) => ({ code, name }))
        .sort((a, b) => a.name.localeCompare(b.name)),
];

export const countryName = (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? code;
export const isEU = (code: string) => code in EU_COUNTRIES;

// European time zones → country. Anything else shops in US dollars.
const ZONES: Record<string, string> = {
    London: 'GB', Belfast: 'GB', Vienna: 'AT', Brussels: 'BE', Sofia: 'BG', Zagreb: 'HR', Nicosia: 'CY',
    Famagusta: 'CY', Prague: 'CZ', Copenhagen: 'DK', Tallinn: 'EE', Helsinki: 'FI', Paris: 'FR',
    Berlin: 'DE', Busingen: 'DE', Athens: 'GR', Budapest: 'HU', Dublin: 'IE', Rome: 'IT', Riga: 'LV',
    Vilnius: 'LT', Luxembourg: 'LU', Malta: 'MT', Monaco: 'MC', Amsterdam: 'NL', Warsaw: 'PL',
    Lisbon: 'PT', Bucharest: 'RO', Bratislava: 'SK', Ljubljana: 'SI', Madrid: 'ES', Stockholm: 'SE',
};

function guess(): string {
    try {
        const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        const [region, city] = zone.split('/');
        if (region === 'Europe' && city && ZONES[city]) return ZONES[city];
        if (zone === 'Atlantic/Madeira' || zone === 'Atlantic/Azores') return 'PT';
        if (zone === 'Atlantic/Canary') return 'ES';
    } catch {
        /* no time zone: default below */
    }
    return 'US';
}

const KEY = 'mused-country';

function read(): string {
    try {
        const saved = localStorage.getItem(KEY);
        if (saved && COUNTRIES.some((c) => c.code === saved)) return saved;
    } catch {
        /* private mode */
    }
    return guess();
}

let country = typeof window === 'undefined' ? 'US' : read();
const listeners = new Set<() => void>();

export function setCountry(code: string) {
    if (!COUNTRIES.some((c) => c.code === code) || code === country) return;
    country = code;
    try {
        localStorage.setItem(KEY, code);
    } catch {
        /* private mode: kept for this visit */
    }
    listeners.forEach((l) => l());
}

export const getCountry = () => country;

/** Whether the visitor has confirmed a country (else it is our guess) */
export function hasChosenCountry() {
    try {
        return !!localStorage.getItem(KEY);
    } catch {
        return true; // private mode: don't keep asking
    }
}

/** Saves the visitor's answer, even when it is the country we guessed */
export function chooseCountry(code: string) {
    setCountry(code);
    try {
        localStorage.setItem(KEY, code);
    } catch {
        /* private mode */
    }
}

/** Currency each country shops in, as Shopify charges it */
export const currencyOf = (code: string) =>
    isEU(code) ? { symbol: '€', code: 'EUR' } : code === 'GB' ? { symbol: '£', code: 'GBP' } : { symbol: '$', code: 'USD' };

/** The country's flag, from its two letters */
export const flagOf = (code: string) =>
    String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));

// "Where are you shopping?" window: opened from the picker, or on the first visit
let pickerOpen = false;
const pickerListeners = new Set<() => void>();
export function openCountryPicker(open = true) {
    pickerOpen = open;
    pickerListeners.forEach((l) => l());
}
export function useCountryPickerOpen() {
    return useSyncExternalStore(
        (cb) => {
            pickerListeners.add(cb);
            return () => pickerListeners.delete(cb);
        },
        () => pickerOpen,
        () => pickerOpen,
    );
}

const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
};

export function useCountry() {
    return useSyncExternalStore(subscribe, getCountry, getCountry);
}

// ── EU orders over €150 from brands outside the EU: duties unpaid (DDU) ──
// Up to €150 per parcel, MUSED collects the customer's VAT at checkout (IOSS),
// so EU prices include it. Over €150 IOSS can't be used: VAT and duties are paid
// to the carrier on delivery, so we show and charge the price WITHOUT VAT.
// Each brand ships its own parcel, so the €150 is counted per brand, on prices
// without VAT (as customs does). Brands shipping from inside the EU have no
// customs at all and always include VAT.
// Decided 21 Dec: DDU over €150 for every brand outside the EU.

/** Brands that ship from inside the EU (names as shown on MUSED) */
export const EU_BASED_BRANDS = ['KIMOONCHO', 'Belted Collective', 'Seamone Paris'];

/** Standard VAT rates, as Shopify uses them in EU prices */
export const VAT_RATES: Record<string, number> = {
    AT: 0.2, BE: 0.21, BG: 0.2, HR: 0.25, CY: 0.19, CZ: 0.21, DK: 0.25, EE: 0.24, FI: 0.255, FR: 0.2,
    DE: 0.19, GR: 0.24, HU: 0.27, IE: 0.23, IT: 0.22, LV: 0.21, LT: 0.21, LU: 0.17, MT: 0.18, MC: 0.2,
    NL: 0.21, PL: 0.23, PT: 0.23, RO: 0.21, SK: 0.23, SI: 0.22, ES: 0.21, SE: 0.25,
};

export const EU_DDU_LIMIT = 150;
export const DDU_NOTICE = 'Import duties and taxes are not included and are paid by you on delivery.';

/** True when this brand's parcel to this country goes through EU customs */
export const isEuImport = (brand: string | null | undefined, country: string) =>
    isEU(country) && !EU_BASED_BRANDS.some((b) => b.toLowerCase() === (brand ?? '').toLowerCase());

/** An EU price (VAT included) without the VAT */
export const withoutVat = (price: number, country: string) =>
    Math.round((price / (1 + (VAT_RATES[country] ?? 0))) * 100) / 100;

/** The price of one piece, or one brand's parcel, as it will be charged */
export function finalPrice(brand: string | null | undefined, price: number, country: string) {
    if (isEuImport(brand, country)) {
        const net = withoutVat(price, country);
        if (net > EU_DDU_LIMIT) return { price: net, ddu: true };
    }
    return { price, ddu: false };
}

/** Bag lines priced per brand parcel: over €150 without VAT, else as they are */
export function parcelPrices<L extends { variantId: string; vendor: string | null; price: number; quantity: number }>(
    lines: L[],
    country: string,
) {
    const byBrand = new Map<string, L[]>();
    for (const l of lines) byBrand.set(l.vendor ?? '', [...(byBrand.get(l.vendor ?? '') ?? []), l]);
    const prices = new Map<string, number>();
    const dduBrands: string[] = [];
    for (const [brand, ls] of byBrand) {
        const total = ls.reduce((n, l) => n + l.price * l.quantity, 0);
        const ddu = finalPrice(brand, total, country).ddu;
        if (ddu) dduBrands.push(brand);
        for (const l of ls) prices.set(l.variantId, ddu ? withoutVat(l.price, country) : l.price);
    }
    const subtotal = lines.reduce((n, l) => n + (prices.get(l.variantId) ?? l.price) * l.quantity, 0);
    return { prices, dduBrands, subtotal };
}
