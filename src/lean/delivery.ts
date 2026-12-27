// lean/delivery.ts
// How long a piece takes to reach the visitor, per brand and market, and the
// returns promise shown next to it. Wording of the full policy: the Shipping
// & Returns page (legalContent.ts).
//
// Rules (decided with Eva, 22 Dec):
//   Delivery: a range on the piece page and per parcel in the bag, in
//     business days = the brand's dispatch time + the carrier's transit time.
//     Brands are asked to dispatch within 5 business days. A brand with no
//     confirmed times shows only where it ships from.
//   Returns, every market: 14 days from delivery to tell us, then 14 days to
//     send the piece back, unworn (missing tags do not block a return). The customer pays return
//     shipping; we refund the piece and the original standard shipping.
//     Faulty or wrong pieces: the brand pays. Final sale only where the law
//     allows it: made-to-measure or personalised pieces, and hygiene items
//     once unsealed. Standard made-to-order pieces can be returned.
//   Updated 27 Dec to match the Brand Partner Agreement (clauses 6.2 and 8).

/** Business days, [fewest, most] */
type Days = [number, number];

interface BrandDelivery {
    /** Where the parcel leaves from, as shown to shoppers */
    from: string;
    /** Order to dispatch */
    dispatch?: Days;
    /** Dispatch to door, per market ('EU' for every EU country, or a country code) */
    transit?: Partial<Record<'US' | 'GB' | 'EU' | string, Days>>;
}

/**
 * Each brand's times, from the brand checklist (22 Dec). Keys are the brand
 * name as shown on MUSED, as in BRAND_RULES (pricing.ts).
 */
export const BRAND_DELIVERY: Record<string, BrandDelivery> = {
    YASOLI: {
        from: 'Brazil',
        dispatch: [1, 2], // in stock; made to order: 7 business days
        transit: { US: [15, 15], GB: [15, 15], EU: [15, 15] }, // standard shipping
    },
    'Maela Co.': { from: 'Turkey' }, // times not received yet
    SESSA: { from: 'the USA' }, // times not received yet
    KIMOONCHO: {
        from: 'Italy',
        dispatch: [1, 2],
        transit: { US: [10, 10], GB: [10, 10], EU: [10, 10] },
    },
    'Belted Collective': { from: 'Germany' }, // times not received yet
    'Seamone Paris': { from: 'France' }, // times not received yet
};

export const RETURN_DAYS = 14;
export const RETURNS_SHORT = `${RETURN_DAYS}-day returns. Return shipping is paid by you.`;
export const POLICY_PATH = '/shipping-returns';

const EU = new Set([
    'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
    'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
]);

/** Business days from order to door for this brand and country, or null if not confirmed */
export function deliveryDays(brand: string | null | undefined, country: string): Days | null {
    const d = brand ? BRAND_DELIVERY[brand] : undefined;
    if (!d?.dispatch || !d.transit) return null;
    const t = d.transit[country] ?? (EU.has(country) ? d.transit.EU : undefined);
    if (!t) return null;
    return [d.dispatch[0] + t[0], d.dispatch[1] + t[1]];
}

/** "Arrives in 16–17 business days", or null if not confirmed */
export function deliveryText(brand: string | null | undefined, country: string): string | null {
    const days = deliveryDays(brand, country);
    if (!days) return null;
    const [a, b] = days;
    return `Arrives in ${a === b ? a : `${a}–${b}`} business days`;
}

/** "Ships from Brazil", or null for a brand we don't know */
export function shipsFrom(brand: string | null | undefined): string | null {
    const d = brand ? BRAND_DELIVERY[brand] : undefined;
    return d ? `Ships from ${d.from}` : null;
}
