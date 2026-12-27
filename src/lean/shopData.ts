// lean/shopData.ts
// Products for the lean shop. With a Storefront API token set (Shopify's
// Headless channel), every product is read straight from Shopify, page by
// page. Without one it falls back to the backend's feed
// (GET /shopify/products), which returns at most 50 products.
//
//   VITE_SHOPIFY_STORE_DOMAIN=phpqez-i7.myshopify.com
//   VITE_SHOPIFY_STOREFRONT_TOKEN=<public Storefront API access token>
//
// The Storefront token is a public, read-only key made for websites, so it
// is fine for it to ship in the browser bundle.
import { useEffect, useState } from 'react';
import axios from 'axios';
import { fromShopifyVendor } from './vendorNames';
import { getCountry, useCountry } from './market';

const API_URL = import.meta.env.VITE_API_URL?.replace('/auth', '') || 'https://mused-backend.onrender.com/api';
const STORE_DOMAIN = (import.meta.env.VITE_SHOPIFY_STORE_DOMAIN as string | undefined) || 'phpqez-i7.myshopify.com';
const STOREFRONT_TOKEN = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN as string | undefined;
const STOREFRONT_VERSION = '2025-07';

export interface ShopVariant {
    id: string;
    title: string;
    price: string;
    availableForSale: boolean;
}

export interface ShopProduct {
    id: string;
    title: string;
    handle: string;
    vendor: string | null;
    image: { url: string; altText?: string | null } | null;
    variants: ShopVariant[];
}

export type ShopState =
    | { status: 'loading'; products: ShopProduct[]; currency: string }
    | { status: 'ready'; products: ShopProduct[]; currency: string }
    | { status: 'error'; products: ShopProduct[]; currency: string };

const PRODUCTS_QUERY = `
query Products($after: String, $country: CountryCode) @inContext(country: $country) {
  products(first: 100, after: $after, sortKey: CREATED_AT, reverse: true) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id title handle vendor
      featuredImage { url altText }
      variants(first: 100) { nodes { id title availableForSale price { amount currencyCode } } }
    }
  }
}`;

interface StorefrontProduct {
    id: string;
    title: string;
    handle: string;
    vendor: string;
    featuredImage: { url: string; altText: string | null } | null;
    variants: { nodes: { id: string; title: string; availableForSale: boolean; price: { amount: string; currencyCode: string } }[] };
}

export async function storefront<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
    const res = await axios.post(
        `https://${STORE_DOMAIN}/api/${STOREFRONT_VERSION}/graphql.json`,
        { query, variables },
        { headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': STOREFRONT_TOKEN ?? '' } },
    );
    if (res.data?.errors?.length) throw new Error(res.data.errors[0].message);
    return res.data.data as T;
}

export const hasStorefront = !!STOREFRONT_TOKEN;

// Every product, newest first, following Shopify's pages of 100
async function loadFromStorefront(country: string) {
    const products: ShopProduct[] = [];
    let currency = 'USD';
    let after: string | null = null;
    for (let page = 0; page < 20; page++) {
        const data: { products: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: StorefrontProduct[] } } =
            await storefront(PRODUCTS_QUERY, { after, country });
        for (const n of data.products.nodes) {
            const variants = n.variants.nodes.map((v) => {
                currency = v.price.currencyCode || currency;
                return { id: v.id, title: v.title, price: v.price.amount, availableForSale: v.availableForSale };
            });
            products.push({
                id: n.id,
                title: n.title,
                handle: n.handle,
                vendor: fromShopifyVendor(n.vendor || null),
                image: n.featuredImage ? { url: n.featuredImage.url, altText: n.featuredImage.altText } : null,
                variants,
            });
        }
        if (!data.products.pageInfo.hasNextPage) break;
        after = data.products.pageInfo.endCursor;
    }
    return { products, currency };
}

function loadFromBackend() {
    return axios.get(`${API_URL}/shopify/products`).then((res) => ({
        products: ((res.data?.products ?? []) as ShopProduct[]).map((p) => ({ ...p, vendor: fromShopifyVendor(p.vendor) })),
        currency: (res.data?.currency as string) || 'USD',
    }));
}

// Fetched once per visit and country, and shared by every page that needs it
const caches = new Map<string, Promise<{ products: ShopProduct[]; currency: string }>>();

export function loadCatalog(country = getCountry()) {
    let cache = caches.get(country);
    if (!cache) {
        cache = (hasStorefront ? loadFromStorefront(country) : loadFromBackend()).catch((err) => {
            caches.delete(country); // let the next visit try again
            throw err;
        });
        caches.set(country, cache);
    }
    return cache;
}

export function useShopProducts(): ShopState {
    const country = useCountry();
    const [state, setState] = useState<ShopState>({ status: 'loading', products: [], currency: 'USD' });

    useEffect(() => {
        let alive = true;
        loadCatalog(country)
            .then(({ products, currency }) => alive && setState({ status: 'ready', products, currency }))
            .catch(() => alive && setState((s) => ({ ...s, status: 'error' })));
        return () => {
            alive = false;
        };
    }, [country]);

    return state;
}

// Shopify's CDN resizes on request: ask for the width the layout needs
export const sized = (url: string, width: number) => `${url}${url.includes('?') ? '&' : '?'}width=${width}`;

export function formatPrice(amount: string | number, currency: string) {
    const n = Number(amount);
    if (!Number.isFinite(n)) return '';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
}

// Lowest price across variants, and whether they differ
export function priceOf(p: ShopProduct) {
    const prices = p.variants.map((v) => Number(v.price)).filter(Number.isFinite);
    if (!prices.length) return null;
    const min = Math.min(...prices);
    return { min, varies: prices.some((x) => x !== min) };
}

export const isSoldOut = (p: ShopProduct) => p.variants.length > 0 && p.variants.every((v) => !v.availableForSale);

// ── One product, for its page ──

export interface ProductDetail extends ShopProduct {
    images: { url: string; altText?: string | null }[];
    descriptionHtml: string | null;
    /** Option names and values, e.g. Colour: Ivory, Green. Empty for single-variant pieces. */
    options: { name: string; values: string[] }[];
    /** Each variant's choice for every option, matched by name */
    choices: Record<string, Record<string, string>>;
}

const PRODUCT_QUERY = `
query Product($handle: String!, $country: CountryCode) @inContext(country: $country) {
  product(handle: $handle) {
    id title handle vendor descriptionHtml
    featuredImage { url altText }
    images(first: 12) { nodes { url altText } }
    options { name optionValues { name } }
    variants(first: 100) {
      nodes { id title availableForSale price { amount currencyCode } selectedOptions { name value } }
    }
  }
}`;

interface StorefrontProductDetail {
    id: string;
    title: string;
    handle: string;
    vendor: string;
    descriptionHtml: string;
    featuredImage: { url: string; altText: string | null } | null;
    images: { nodes: { url: string; altText: string | null }[] };
    options: { name: string; optionValues: { name: string }[] }[];
    variants: {
        nodes: {
            id: string;
            title: string;
            availableForSale: boolean;
            price: { amount: string; currencyCode: string };
            selectedOptions: { name: string; value: string }[];
        }[];
    };
}

const isDefault = (options: { name: string; values: string[] }[]) =>
    options.length === 1 && options[0].values.length === 1 && options[0].values[0] === 'Default Title';

async function loadDetail(handle: string, country: string): Promise<{ product: ProductDetail | null; currency: string }> {
    if (hasStorefront) {
        const data = await storefront<{ product: StorefrontProductDetail | null }>(PRODUCT_QUERY, { handle, country });
        const n = data.product;
        if (!n) return { product: null, currency: 'USD' };
        const currency = n.variants.nodes[0]?.price.currencyCode || 'USD';
        let options = n.options.map((o) => ({ name: o.name, values: o.optionValues.map((v) => v.name) }));
        if (isDefault(options)) options = [];
        const images = n.images.nodes.length ? n.images.nodes : n.featuredImage ? [n.featuredImage] : [];
        return {
            currency,
            product: {
                id: n.id,
                title: n.title,
                handle: n.handle,
                vendor: fromShopifyVendor(n.vendor || null),
                image: images[0] ?? null,
                images,
                descriptionHtml: n.descriptionHtml || null,
                options,
                choices: Object.fromEntries(
                    n.variants.nodes.map((v) => [v.id, Object.fromEntries(v.selectedOptions.map((o) => [o.name, o.value]))]),
                ),
                variants: n.variants.nodes.map((v) => ({
                    id: v.id,
                    title: v.title,
                    price: v.price.amount,
                    availableForSale: v.availableForSale,
                })),
            },
        };
    }

    // Backend feed: one image, no description, variants named by title
    const { products, currency } = await loadCatalog(country);
    const p = products.find((x) => x.handle === handle);
    if (!p) return { product: null, currency };
    let options = [{ name: 'Option', values: p.variants.map((v) => v.title) }];
    if (isDefault(options) || p.variants.length < 2) options = [];
    return {
        currency,
        product: {
            ...p,
            images: p.image ? [p.image] : [],
            descriptionHtml: null,
            options,
            choices: Object.fromEntries(p.variants.map((v) => [v.id, { Option: v.title }])),
        },
    };
}

export type ProductState =
    | { status: 'loading' }
    | { status: 'missing' }
    | { status: 'error' }
    | { status: 'ready'; product: ProductDetail; currency: string };

export function useProduct(handle: string | undefined): ProductState {
    const country = useCountry();
    const [state, setState] = useState<ProductState>({ status: 'loading' });

    useEffect(() => {
        if (!handle) return;
        let alive = true;
        setState({ status: 'loading' });
        loadDetail(handle, country)
            .then(({ product, currency }) => {
                if (!alive) return;
                setState(product ? { status: 'ready', product, currency } : { status: 'missing' });
            })
            .catch(() => alive && setState({ status: 'error' }));
        return () => {
            alive = false;
        };
    }, [handle, country]);

    return state;
}

// ── Bag prices for the visitor's country ──

const VARIANT_PRICES_QUERY = `
query VariantPrices($ids: [ID!]!, $country: CountryCode) @inContext(country: $country) {
  nodes(ids: $ids) { ... on ProductVariant { id price { amount currencyCode } } }
}`;

/** Each variant's price and currency in that country, from Shopify */
export async function variantPrices(ids: string[], country: string) {
    const out = new Map<string, { price: number; currency: string }>();
    if (!hasStorefront || !ids.length) return out;
    const data = await storefront<{ nodes: ({ id: string; price: { amount: string; currencyCode: string } } | null)[] }>(
        VARIANT_PRICES_QUERY,
        { ids, country },
    );
    for (const n of data.nodes) if (n?.price) out.set(n.id, { price: Number(n.price.amount), currency: n.price.currencyCode });
    return out;
}

// ── Any card's price in the visitor's country ──
// The wardrobe grid and saved pieces come from the backend or were saved
// earlier, in dollars. Cards look their piece up here instead: every product's
// price for the visitor's country, from the same Storefront list (cached).

type CountryPrice = { min: number; varies: boolean; currency: string };
const countryPriceMaps = new Map<string, Map<string, CountryPrice>>();

export function useCountryPrice(handle: string): CountryPrice | null {
    const country = useCountry();
    const [map, setMap] = useState(() => countryPriceMaps.get(country) ?? null);
    useEffect(() => {
        if (!hasStorefront) return;
        const cached = countryPriceMaps.get(country);
        if (cached) return setMap(cached);
        let alive = true;
        loadCatalog(country)
            .then(({ products, currency }) => {
                const m = new Map<string, CountryPrice>();
                for (const p of products) {
                    const pr = priceOf(p);
                    if (pr) m.set(p.handle, { ...pr, currency });
                }
                countryPriceMaps.set(country, m);
                if (alive) setMap(m);
            })
            .catch(() => {
                /* keep the card's own price */
            });
        return () => {
            alive = false;
        };
    }, [country]);
    return map?.get(handle) ?? null;
}
