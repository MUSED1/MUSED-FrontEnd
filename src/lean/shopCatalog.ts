// lean/shopCatalog.ts
// The wardrobe's paged catalog: one page of pieces at a time from the backend
// (which keeps its own copy of the Shopify catalog), plus the list of labels.
//
//   useShopPage({ label, sort, pages })  → the pieces shown, with loadMore()
//   useShopLabels()                      → every label with its piece count
//
// Results are kept in memory for a minute, so coming Back from a piece shows
// the same grid straight away (and the scroll position can be put back).
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ShopProduct } from './shopData';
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

// ── Pieces ───────────────────────────────────────────────────────────────────

type Entry = { items: ShopProduct[]; total: number; currency: string; vendor: string | null; at: number };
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
    if (!hit || Date.now() - hit.at > CACHE_MS || hit.items.length < Math.min(want, hit.total)) return null;
    return { key, status: 'ready', loadingMore: false, moreError: false, ...hit };
}

/**
 * The wardrobe grid. `pages` is how many pages to show on arrival (from the
 * URL, so Back returns to the same length of grid); after that, loadMore()
 * adds one page at a time.
 */
export function useShopPage({ label, sort, pages }: { label: string | null; sort: ShopSort; pages: number }) {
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
        fetchPage({ label, sort, offset: 0, limit: want }, ctrl.signal)
            .then((r) => {
                const entry: Entry = { items: r.products, total: r.total, currency: r.currency, vendor: r.vendor, at: Date.now() };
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
export function useShopLabels() {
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