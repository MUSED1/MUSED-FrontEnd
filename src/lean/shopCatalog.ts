// lean/shopCatalog.ts
// The wardrobe's paged catalog: one page of pieces at a time from the backend
// (which keeps its own copy of the Shopify catalog), plus the list of labels.
//
//   useShopPage({ label, sort, pages })  → the pieces shown, with loadMore()
//   useShopLabels()                      → every label with its piece count
//
// Results are kept in memory for a minute, so coming Back from a piece shows
// the same grid straight away (and the scroll position can be put back).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { hasStorefront, loadCatalog, priceOf, type ShopProduct } from './shopData';
import { useCountry } from './market';
import { piecePrice, useFx, type Fx } from './pricing';
import { fromShopifyVendor, toShopifyVendor } from './vendorNames';

const API_URL = import.meta.env.VITE_API_URL?.replace('/auth', '') || 'https://mused-backend.onrender.com/api';

export const PAGE_SIZE = 24;
/** Most pages restored at once from a ?page= link (the backend serves up to 200 per request). */
export const MAX_RESTORED_PAGES = 8;
const CACHE_MS = 60 * 1000;

export type ShopSort = 'new' | 'price-asc' | 'price-desc';
export type ShopLabel = { name: string; count: number };

interface PageResponse {
    success: boolean;
    message?: string;
    currency: string;
    vendor: string | null;
    products: ShopProduct[];
    total: number;
    hasMore: boolean;
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, { signal });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) throw new Error(json?.message || `HTTP ${res.status}`);
    return json as T;
}

function fetchPage(
    { label, sort, offset, limit }: { label: string | null; sort: ShopSort; offset: number; limit: number },
    signal?: AbortSignal,
) {
    const qs = new URLSearchParams({ offset: String(offset), limit: String(limit), sort, image: '1' });
    if (label) qs.set('vendor', toShopifyVendor(label));
    return getJson<PageResponse>(`/shopify/products?${qs}`, signal).then((r) => ({
        ...r,
        vendor: fromShopifyVendor(r.vendor),
        products: r.products.map((p) => ({ ...p, vendor: fromShopifyVendor(p.vendor) })),
    }));
}

// ── All labels mixed (the default view: all pieces, newest) ──────────────────
// The backend lists pieces label by label, so "All" would show one label's
// pieces for pages. Instead the whole catalog (126 pieces now) is fetched once
// and each label is spread evenly through it: a label with n pieces takes the
// places (i + 0.5) / n along the list, so small labels show up as often, in
// proportion, as big ones. The order is fixed, so Back lands on the same grid.

const MIXED_FETCH = 200; // the most the backend serves per request

function spreadLabels(products: ShopProduct[]): ShopProduct[] {
    const groups = new Map<string, ShopProduct[]>();
    for (const p of products) {
        const k = (p.vendor ?? '').toLowerCase();
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k)!.push(p);
    }
    const order = [...groups.keys()];
    return order
        .flatMap((k, g) => groups.get(k)!.map((p, i, all) => ({ p, at: (i + 0.5) / all.length, g })))
        .sort((a, b) => a.at - b.at || a.g - b.g)
        .map((x) => x.p);
}

async function fetchMixed(signal?: AbortSignal) {
    const first = await fetchPage({ label: null, sort: 'new', offset: 0, limit: MIXED_FETCH }, signal);
    const products = [...first.products];
    while (products.length < first.total) {
        const more = await fetchPage({ label: null, sort: 'new', offset: products.length, limit: MIXED_FETCH }, signal);
        if (!more.products.length) break;
        products.push(...more.products);
    }
    return { ...first, products: spreadLabels(products), total: products.length };
}

// ── Pieces ───────────────────────────────────────────────────────────────────

/** In the mixed view, `all` holds the whole mixed catalog and `items` the part shown so far. */
type Entry = { items: ShopProduct[]; total: number; currency: string; vendor: string | null; at: number; all?: ShopProduct[] };
const pageCache = new Map<string, Entry>();

type State = Omit<Entry, 'at'> & {
    key: string;
    status: 'loading' | 'ready' | 'error';
    loadingMore: boolean;
    moreError: boolean;
};

const cacheKey = (label: string | null, sort: ShopSort) => `${(label ?? '').toLowerCase()}|${sort}`;

function fromCache(key: string, want: number): State | null {
    const hit = pageCache.get(key);
    if (!hit || Date.now() - hit.at > CACHE_MS) return null;
    if (hit.all) {
        const items = hit.all.slice(0, Math.max(want, hit.items.length));
        return { key, status: 'ready', loadingMore: false, moreError: false, ...hit, items };
    }
    if (hit.items.length < Math.min(want, hit.total)) return null;
    return { key, status: 'ready', loadingMore: false, moreError: false, ...hit };
}

/**
 * The wardrobe grid. `pages` is how many pages to show on arrival (from the
 * URL, so Back returns to the same length of grid); after that, loadMore()
 * adds one page at a time.
 */
function useBackendPage({ label, sort, pages }: { label: string | null; sort: ShopSort; pages: number }) {
    const key = cacheKey(label, sort);
    const want = Math.min(Math.max(1, pages), MAX_RESTORED_PAGES) * PAGE_SIZE;

    const [state, setState] = useState<State>(
        () =>
            fromCache(key, want) ?? {
                key,
                status: 'loading',
                items: [],
                total: 0,
                currency: 'USD',
                vendor: null,
                loadingMore: false,
                moreError: false,
            },
    );

    // A new label or sort: start over from the first page.
    useEffect(() => {
        const hit = fromCache(key, want);
        if (hit) {
            setState(hit);
            return;
        }
        const ctrl = new AbortController();
        setState((s) => ({ ...s, key, status: 'loading', items: [], total: 0, loadingMore: false, moreError: false }));
        const mixed = !label && sort === 'new';
        (mixed ? fetchMixed(ctrl.signal) : fetchPage({ label, sort, offset: 0, limit: want }, ctrl.signal))
            .then((r) => {
                const entry: Entry = {
                    items: mixed ? r.products.slice(0, want) : r.products,
                    all: mixed ? r.products : undefined,
                    total: r.total,
                    currency: r.currency,
                    vendor: r.vendor,
                    at: Date.now(),
                };
                pageCache.set(key, entry);
                setState({ key, status: 'ready', loadingMore: false, moreError: false, ...entry });
            })
            .catch(() => {
                if (!ctrl.signal.aborted) setState((s) => ({ ...s, status: 'error' }));
            });
        return () => ctrl.abort();
        // `want` is only read on arrival or a filter change; more pages come from loadMore
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const busy = useRef(false);
    const loadMore = useCallback(() => {
        const s = state;
        if (busy.current || s.status !== 'ready' || s.items.length >= s.total) return;
        // Mixed view: the whole catalog is already here, show the next page of it
        const all = pageCache.get(s.key)?.all;
        if (all) {
            const items = all.slice(0, s.items.length + PAGE_SIZE);
            pageCache.set(s.key, { ...pageCache.get(s.key)!, items, at: Date.now() });
            setState((prev) => (prev.key !== s.key ? prev : { ...prev, items }));
            return;
        }
        busy.current = true;
        setState((prev) => ({ ...prev, loadingMore: true, moreError: false }));
        fetchPage({ label, sort, offset: s.items.length, limit: PAGE_SIZE })
            .then((r) => {
                setState((prev) => {
                    if (prev.key !== s.key) return prev; // the filter changed meanwhile
                    const seen = new Set(prev.items.map((p) => p.id));
                    const items = [...prev.items, ...r.products.filter((p) => !seen.has(p.id))];
                    const entry: Entry = { items, total: r.total, currency: r.currency, vendor: r.vendor, at: Date.now() };
                    pageCache.set(s.key, entry);
                    return { ...prev, ...entry, loadingMore: false };
                });
            })
            .catch(() => setState((prev) => (prev.key !== s.key ? prev : { ...prev, loadingMore: false, moreError: true })))
            .finally(() => {
                busy.current = false;
            });
    }, [state, label, sort]);

    // While a new label/sort loads, don't show the previous one's pieces
    const current = state.key === key ? state : { ...state, status: 'loading' as const, items: [], total: 0 };

    return {
        status: current.status,
        products: current.items,
        total: current.total,
        currency: current.currency,
        /** The label as Shopify spells it (a ?label=sessa link still shows "SESSA") */
        vendor: current.vendor,
        hasMore: current.items.length < current.total,
        loadingMore: current.loadingMore,
        moreError: current.moreError,
        pagesLoaded: Math.ceil(current.items.length / PAGE_SIZE),
        loadMore,
    };
}

// ── Labels ───────────────────────────────────────────────────────────────────

let labelsCache: { at: number; labels: ShopLabel[] } | null = null;
let labelsInflight: Promise<ShopLabel[]> | null = null;

function loadLabels() {
    if (labelsCache && Date.now() - labelsCache.at < CACHE_MS) return Promise.resolve(labelsCache.labels);
    labelsInflight ??= getJson<{ vendors: ShopLabel[] }>('/shopify/vendors?image=1')
        .then((r) => {
            const labels = r.vendors.map((v) => ({ ...v, name: fromShopifyVendor(v.name) })).sort((a, b) => a.name.localeCompare(b.name));
            labelsCache = { at: Date.now(), labels };
            return labels;
        })
        .finally(() => {
            labelsInflight = null;
        });
    return labelsInflight;
}

/** Every label in the shop (not only those on the pages loaded so far). */
function useBackendLabels() {
    const [labels, setLabels] = useState<ShopLabel[]>(() => labelsCache?.labels ?? []);
    useEffect(() => {
        let live = true;
        loadLabels()
            .then((l) => live && setLabels(l))
            .catch(() => {
                /* the chips just show "All" */
            });
        return () => {
            live = false;
        };
    }, []);
    return labels;
}
// ── From Shopify, for the visitor's country ──────────────────────────────────
// With the Storefront API, the wardrobe is built from Shopify's own list for
// the visitor's country: only pieces that can be shipped there, sorted by the
// price they'll pay (see pricing.ts). Everything is in memory, so pages are
// just slices of the list.

type Ready = { country: string; products: ShopProduct[]; currency: string; fx: Fx };

function useCountryCatalog() {
    const country = useCountry();
    const fx = useFx();
    const [data, setData] = useState<{ country: string; products: ShopProduct[]; currency: string } | null>(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        let alive = true;
        setFailed(false);
        loadCatalog(country)
            .then((r) => alive && setData({ country, ...r }))
            .catch(() => alive && setFailed(true));
        return () => {
            alive = false;
        };
    }, [country]);
    const ready: Ready | null = data && fx && data.country === country ? { ...data, fx } : null;
    // Each piece's delivered price; pieces that can't ship there are left out
    const priced = useMemo(() => {
        if (!ready) return [];
        return ready.products.flatMap((p) => {
            const pr = priceOf(p);
            if (!pr) return [];
            const d = piecePrice(p.vendor, pr.min, ready.country, ready.fx, p.handle);
            return d.available ? [{ p, total: d.total }] : [];
        });
    }, [ready]);
    return { ready, priced, failed };
}

function useCountryPage({ label, sort, pages }: { label: string | null; sort: ShopSort; pages: number }) {
    const { ready, priced, failed } = useCountryCatalog();
    const key = cacheKey(label, sort);
    const start = Math.min(Math.max(1, pages), MAX_RESTORED_PAGES) * PAGE_SIZE;
    const [shown, setShown] = useState({ key, n: start });
    if (shown.key !== key) setShown({ key, n: start });

    const list = useMemo(() => {
        const want = label?.toLowerCase();
        const mine = want ? priced.filter((x) => (x.p.vendor ?? '').toLowerCase() === want) : priced;
        if (sort === 'price-asc') return [...mine].sort((a, b) => a.total - b.total).map((x) => x.p);
        if (sort === 'price-desc') return [...mine].sort((a, b) => b.total - a.total).map((x) => x.p);
        return want ? mine.map((x) => x.p) : spreadLabels(mine.map((x) => x.p));
    }, [priced, label, sort]);

    const n = shown.key === key ? shown.n : start;
    const items = list.slice(0, n);
    const vendor = label ? ready?.products.find((p) => (p.vendor ?? '').toLowerCase() === label.toLowerCase())?.vendor ?? label : null;
    const loadMore = useCallback(() => setShown((s) => ({ key, n: s.n + PAGE_SIZE })), [key]);

    return {
        status: (failed ? 'error' : ready ? 'ready' : 'loading') as 'loading' | 'ready' | 'error',
        products: items,
        total: list.length,
        currency: ready?.currency ?? 'USD',
        vendor,
        hasMore: items.length < list.length,
        loadingMore: false,
        moreError: false,
        pagesLoaded: Math.ceil(items.length / PAGE_SIZE),
        loadMore,
    };
}

function useCountryLabels(): ShopLabel[] {
    const { priced } = useCountryCatalog();
    return useMemo(() => {
        const counts = new Map<string, number>();
        for (const { p } of priced) if (p.vendor) counts.set(p.vendor, (counts.get(p.vendor) ?? 0) + 1);
        return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
    }, [priced]);
}

/**
 * The wardrobe grid. `pages` is how many pages to show on arrival (from the
 * URL, so Back returns to the same length of grid); after that, loadMore()
 * adds one page at a time.
 */
export const useShopPage = hasStorefront ? useCountryPage : useBackendPage;

/** Every label in the shop (for the visitor's country, with the Storefront API). */
export const useShopLabels = hasStorefront ? useCountryLabels : useBackendLabels;
