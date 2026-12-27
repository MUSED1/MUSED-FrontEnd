// lean/pricing.ts
// The price a visitor actually pays for a piece, delivered to their country,
// and whether it can be shipped there at all. Same rules as checkout.
//
//   Brand ships DDP (or we collect the VAT):  product + VAT + duties + shipping
//   Brand ships DDU:  product + shipping; VAT and duties paid on delivery
//   Brand doesn't ship there (no rate):  the piece is hidden in that country
//
// Rules per market (decided with Eva, 21 Dec):
//   EU, brand outside the EU, parcel up to €150 (without VAT): MUSED collects
//     the country's VAT (IOSS) on the piece AND on shipping, plus the EU import
//     fee (€3 customs duty + €2 handling fee, both per item, plus VAT).
//     Nothing due on delivery. "Item" is a line of the customs declaration
//     (Regulations (EU) 2026/382 and 2026/2152): we count each different
//     product as one, whatever the quantity.
//   EU, brand outside the EU, over €150: DDU. Price without VAT + shipping.
//   EU, brand inside the EU: no customs. Price with VAT at the brand's own
//     country's rate (none if the brand is VAT-exempt) + shipping.
//   UK: parcels of £135 or less are hidden until MUSED's UK VAT number is
//     live (the legal limit; UK prices are in pounds, so no margin needed).
//     Over that: DDU, price + shipping.
//   US: DDU (product + shipping) unless the brand ships from the US.
//   Unknown DDP/DDU: treated as DDU until the brand confirms.
//
// Shipping is charged once per brand parcel: a piece's price includes it, and
// the bag counts it once for several pieces from the same brand.
import { useEffect, useState } from 'react';
import { EU_DDU_LIMIT, VAT_RATES, isEU, useCountry } from './market';
import { hasStorefront, loadCatalog, priceOf } from './shopData';

type Rate = {
    amount: number;
    currency: 'USD' | 'EUR';
    /** Free shipping from this much (in the rate's currency, product prices without VAT) */
    freeFrom?: number;
    /** Only set when the brand has confirmed DDP; otherwise DDU */
    ddp?: boolean;
};

interface BrandRule {
    /** Where the brand ships from */
    from: 'EU' | 'US' | 'other';
    /** EU brand that charges no VAT (e.g. Italian forfettario) */
    vatExempt?: boolean;
    /** EU brand: the country whose VAT it charges to EU customers, as at checkout */
    homeVat?: string;
    US?: Rate;
    GB?: Rate;
    /** EU rates: by country code, '*' for every other EU country. Missing = doesn't ship there */
    EU?: Record<string, Rate>;
}

/**
 * Each brand's shipping, from "Shipping rules – UK EU US" (21 Dec). Keys are
 * the brand name as shown on MUSED. A brand that's not here is shown nowhere.
 */
export const BRAND_RULES: Record<string, BrandRule> = {
    YASOLI: {
        from: 'other', // São Paulo, Brazil. DDU everywhere (19 Dec)
        US: { amount: 45, currency: 'USD' },
        GB: { amount: 45, currency: 'USD' },
        EU: { '*': { amount: 45, currency: 'USD' } },
    },
    'Maela Co.': {
        from: 'other', // Izmir, Turkey. US DDP/DDU not confirmed: DDU
        US: { amount: 30, currency: 'USD' },
        GB: { amount: 32, currency: 'USD' },
        EU: { '*': { amount: 30, currency: 'USD' } },
    },
    SESSA: {
        from: 'US', // USA
        US: { amount: 10, currency: 'USD', freeFrom: 250 },
        GB: { amount: 45, currency: 'USD', freeFrom: 350 },
        EU: { '*': { amount: 45, currency: 'USD', freeFrom: 350 } },
    },
    KIMOONCHO: {
        from: 'EU', // Verbania, Italy. Forfettario: no VAT. DDU to the US and UK
        vatExempt: true,
        US: { amount: 65, currency: 'USD', freeFrom: 550 },
        GB: { amount: 35, currency: 'USD', freeFrom: 550 },
        EU: { '*': { amount: 25, currency: 'USD', freeFrom: 550 } },
    },
    'Belted Collective': {
        from: 'EU', // Germany. Other EU countries off for now; UK rate to confirm
        homeVat: 'DE',
        US: { amount: 48.9, currency: 'EUR' },
        GB: { amount: 40.47, currency: 'EUR' },
        EU: { DE: { amount: 6.95, currency: 'EUR', freeFrom: 150 }, NL: { amount: 12.95, currency: 'EUR' } },
    },
    'Seamone Paris': {
        from: 'EU', // France. No UK or US
        homeVat: 'FR',
        EU: { FR: { amount: 7.99, currency: 'EUR', freeFrom: 150 }, '*': { amount: 10, currency: 'EUR' } },
    },
    // RIIDE: no shipping rates yet, so not shown anywhere
};

export const UK_MINIMUM_GBP = 135;
/** Why a UK piece is hidden: the brand ships there, but the parcel is under the minimum */
export const UK_MINIMUM_NOTE = `UK orders must be over £${UK_MINIMUM_GBP} per label for now`;
const EU_IMPORT_FEE = { duty: 3, handling: 2 }; // euros per item, plus VAT

/** Exchange rates as Shopify uses them: local currency per US dollar (without VAT), and euros per dollar */
export type Fx = { local: number; eurPerUsd: number };

const rateFor = (rule: BrandRule, country: string): Rate | null =>
    country === 'US' ? rule.US ?? null : country === 'GB' ? rule.GB ?? null : isEU(country) ? rule.EU?.[country] ?? rule.EU?.['*'] ?? null : null;

const ruleFor = (brand: string | null | undefined) => {
    const key = Object.keys(BRAND_RULES).find((k) => k.toLowerCase() === (brand ?? '').toLowerCase());
    return key ? BRAND_RULES[key] : null;
};

const round = (n: number) => Math.round(n * 100) / 100;

export interface Parcel {
    /** Can this brand's parcel be shipped to the country? */
    available: boolean;
    /** Why not, when it can't */
    reason?: 'no_shipping' | 'uk_minimum';
    /** Each line's price as charged (VAT taken off when it isn't charged) */
    linePrices: number[];
    goods: number;
    shipping: number;
    /** EU import fee (with its VAT), when MUSED collects it */
    importFee: number;
    total: number;
    /** VAT and duties paid on delivery */
    ddu: boolean;
    /** VAT included in the total */
    vatIncluded: boolean;
}

/**
 * One brand's parcel to a country. `lines` carry Shopify's price for that
 * country (EU prices include VAT) and the quantity.
 */
export function parcel(
    brand: string | null | undefined,
    lines: { price: number; quantity: number; handle?: string }[],
    country: string,
    fx: Fx,
): Parcel {
    const none: Parcel = { available: false, reason: 'no_shipping', linePrices: lines.map((l) => l.price), goods: 0, shipping: 0, importFee: 0, total: 0, ddu: false, vatIncluded: false };
    const rule = ruleFor(brand);
    const rate = rule && rateFor(rule, country);
    if (!rule || !rate) return none;

    const eu = isEU(country);
    const vat = eu ? VAT_RATES[country] ?? 0 : 0;
    const net = (p: number) => (eu ? p / (1 + vat) : p); // Shopify's EU prices include VAT
    const netGoods = lines.reduce((n, l) => n + net(l.price) * l.quantity, 0);

    // Shipping in local money, free over the brand's threshold
    const toLocal = (amount: number, cur: 'USD' | 'EUR') => (cur === 'USD' ? amount * fx.local : (amount / fx.eurPerUsd) * fx.local);
    const goodsInRateCurrency = rate.currency === 'USD' ? netGoods / fx.local : (netGoods / fx.local) * fx.eurPerUsd;
    // Shopify rounds converted prices (a $550 coat is £437, worth $547), so outside
    // the US a piece within 1% of the threshold still counts as reaching it
    const reached = country === 'US' ? goodsInRateCurrency : goodsInRateCurrency * 1.01;
    const free = rate.freeFrom != null && reached >= rate.freeFrom;
    const ship = free ? 0 : toLocal(rate.amount, rate.currency);

    let linePrices = lines.map((l) => l.price);
    let shipping = ship;
    let importFee = 0;
    let ddu = false;
    let vatIncluded = false;

    if (eu) {
        if (rule.from === 'EU') {
            // No customs. VAT as the brand charges it (shipping as quoted)
            if (rule.vatExempt) linePrices = lines.map((l) => round(net(l.price)));
            else {
                const home = VAT_RATES[rule.homeVat ?? country] ?? vat;
                linePrices = lines.map((l) => (home === vat ? l.price : round(net(l.price) * (1 + home))));
                vatIncluded = true;
            }
        } else if (netGoods > EU_DDU_LIMIT) {
            // Over €150: DDU, nothing collected by us
            linePrices = lines.map((l) => round(net(l.price)));
            ddu = true;
        } else {
            // Up to €150: we collect VAT on everything, plus the import fee
            vatIncluded = true;
            shipping = ship * (1 + vat);
            const products = new Set(lines.map((l, i) => l.handle ?? String(i))).size;
            importFee = toLocal((EU_IMPORT_FEE.duty + EU_IMPORT_FEE.handling) * products, 'EUR') * (1 + vat);
        }
    } else if (country === 'GB') {
        if (netGoods <= UK_MINIMUM_GBP) return { ...none, reason: 'uk_minimum' };
        ddu = !rate.ddp;
    } else {
        // US
        ddu = rule.from !== 'US' && !rate.ddp;
    }

    const goods = linePrices.reduce((n, p, i) => n + p * lines[i].quantity, 0);
    shipping = round(shipping);
    importFee = round(importFee);
    return { available: true, linePrices, goods: round(goods), shipping, importFee, total: round(goods + shipping + importFee), ddu, vatIncluded };
}

/** One piece delivered on its own: what the wardrobe and the piece page show */
export const piecePrice = (brand: string | null | undefined, price: number, country: string, fx: Fx, handle?: string) =>
    parcel(brand, [{ price, quantity: 1, handle }], country, fx);

/** A short line under the price saying what it includes */
export function priceNote(p: Parcel, country: string) {
    if (!p.available) return p.reason === 'uk_minimum' ? UK_MINIMUM_NOTE : 'Not available in your country yet';
    if (p.ddu) return 'Includes shipping · import VAT and duties paid on delivery';
    if (isEU(country)) return p.vatIncluded ? 'Includes shipping and VAT' : 'Includes shipping · no VAT';
    return 'Includes shipping';
}

// ── Exchange rates, read from Shopify's own prices ──
// Shopify converts our dollar prices for each market. Comparing the same
// products in dollars and in the visitor's currency gives the rate it uses.

const fxCache = new Map<string, Promise<Fx>>();

function median(xs: number[]) {
    const s = [...xs].sort((a, b) => a - b);
    return s.length ? s[Math.floor(s.length / 2)] : 1;
}

async function ratio(country: string): Promise<number> {
    if (country === 'US') return 1;
    const [us, local] = await Promise.all([loadCatalog('US'), loadCatalog(country)]);
    const usd = new Map(us.products.map((p) => [p.handle, priceOf(p)?.min ?? 0]));
    const vat = isEU(country) ? VAT_RATES[country] ?? 0 : 0;
    return median(
        local.products
            .map((p) => ({ l: priceOf(p)?.min ?? 0, u: usd.get(p.handle) ?? 0 }))
            .filter((x) => x.l > 0 && x.u > 0)
            .map((x) => x.l / (1 + vat) / x.u),
    );
}

export function loadFx(country: string): Promise<Fx> {
    let hit = fxCache.get(country);
    if (!hit) {
        hit = Promise.all([ratio(country), ratio('FR')]).then(([local, eurPerUsd]) =>
            // One euro rate for every EU country: each country's own estimate is a
            // few cents off, because Shopify rounds its prices
            ({ local: isEU(country) ? eurPerUsd : local, eurPerUsd }),
        );
        hit.catch(() => fxCache.delete(country));
        fxCache.set(country, hit);
    }
    return hit;
}

/** The exchange rates for the visitor's country (null while loading, or without the Storefront API) */
export function useFx(): Fx | null {
    const country = useCountry();
    const [fx, setFx] = useState<{ country: string; fx: Fx } | null>(null);
    useEffect(() => {
        if (!hasStorefront) return;
        let alive = true;
        loadFx(country)
            .then((f) => alive && setFx({ country, fx: f }))
            .catch(() => {
                /* prices fall back to Shopify's own */
            });
        return () => {
            alive = false;
        };
    }, [country]);
    return fx?.country === country ? fx.fx : null;
}
