// lean/vendorNames.ts
// Some labels are spelled differently in Shopify (the product's "vendor") from
// the name we show. Pieces are renamed as they arrive, so the whole site
// (cards, piece pages, the wardrobe filters, liked pieces, emails) shows our
// name; asking the backend for a label's pieces translates it back.
//
// To add one: 'Name in Shopify': 'Name on MUSED'. It is simpler still to fix
// the vendor in Shopify itself; then remove the line here.

const SHOPIFY_TO_MUSED: Record<string, string> = {
    'Sofia Turygina': 'KIMOONCHO',
    Kimooncho: 'KIMOONCHO',
    'riide studio': 'RIIDE',
    Seamone: 'Seamone Paris',
};

/** Shopify's vendor → the label name we show */
export function fromShopifyVendor<T extends string | null | undefined>(vendor: T): T {
    return (vendor ? (SHOPIFY_TO_MUSED[vendor] ?? vendor) : vendor) as T;
}

/** The label name we show → Shopify's vendor (for asking the backend) */
export function toShopifyVendor(label: string): string {
    const want = label.toLowerCase();
    return Object.keys(SHOPIFY_TO_MUSED).find((k) => SHOPIFY_TO_MUSED[k].toLowerCase() === want) ?? label;
}
