// lean/AdminLikes.tsx
// Admin portal for likes: what visitors love on the lookbook site.
// Totals, the most-loved pieces (open one to see who liked it), brands,
// and recent activity, for the last 7 / 30 / 90 days or all time.
// Data: GET /api/interest/summary, /recent, /piece/:handle, /export.csv
// (admins only, see routes/interest.js).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { API_CONFIG } from '../utils/api';
import './lean.css';

// ── Types (match routes/interest.js) ─────────────────────────────────────────
export interface Totals {
    activeLikes: number;
    activeReserves: number;
    removed: number;
    visitors: number;
    visitorsWithEmail: number;
}
export interface PieceRow {
    handle: string;
    title: string;
    vendor: string;
    price: number | null;
    currency: string;
    likes: number;
    reserves: number;
    withEmail: number;
    lastAt: string;
}
export interface VendorRow {
    vendor: string;
    likes: number;
    pieces: number;
}
export interface Activity {
    kind: 'like' | 'reserve';
    active: boolean;
    handle: string;
    title: string;
    vendor: string;
    option: string | null;
    price: number | null;
    currency: string;
    email: string | null;
    visitor: string;
    firstAt: string;
    lastAt: string;
}
export interface Summary {
    since: string | null;
    totals: Totals;
    pieces: PieceRow[];
    vendors: VendorRow[];
}

const PERIODS = [
    { days: 7, label: '7 days' },
    { days: 30, label: '30 days' },
    { days: 90, label: '90 days' },
    { days: 0, label: 'All time' },
];
type Tab = 'pieces' | 'brands' | 'activity';

// ── API ──────────────────────────────────────────────────────────────────────
class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

async function adminFetch(path: string, days: number): Promise<Response> {
    const sep = path.includes('?') ? '&' : '?';
    const url = `${API_CONFIG.baseURL}/interest${path}${days ? `${sep}days=${days}` : ''}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
    if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new ApiError(json.message || `Error ${res.status}`, res.status);
    }
    return res;
}
const getJson = async <T,>(path: string, days: number): Promise<T> => (await (await adminFetch(path, days)).json()).data as T;

// ── Formatting ───────────────────────────────────────────────────────────────
const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function ago(iso: string, now = Date.now()) {
    const s = Math.round((new Date(iso).getTime() - now) / 1000);
    const steps: [Intl.RelativeTimeFormatUnit, number][] = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [unit, secs] of steps) if (Math.abs(s) >= secs) return rtf.format(Math.round(s / secs), unit);
    return 'just now';
}
const money = (price: number | null, currency: string) =>
    price === null || !currency ? '' : new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).format(price);
const dateTime = (iso: string) => new Date(iso).toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' });

function verb(a: Activity) {
    if (a.kind === 'like') return a.active ? 'liked' : 'unliked';
    return a.active ? `pre-reserved${a.option ? ` (${a.option})` : ''}` : 'removed a pre-reserve of';
}

// ═════════════════════════════════════════════════════════════════════════════
// Page: loads the data, then hands it to the view
// ═════════════════════════════════════════════════════════════════════════════
export function AdminLikes() {
    const { isAuthenticated, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    const [days, setDays] = useState(30);
    const [summary, setSummary] = useState<Summary | null>(null);
    const [recent, setRecent] = useState<Activity[] | null>(null);
    const [error, setError] = useState<{ message: string; status: number } | null>(null);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);

    useEffect(() => {
        if (!authLoading && !isAuthenticated) navigate('/login');
    }, [authLoading, isAuthenticated, navigate]);

    // Bumped by Refresh to load the same period again
    const [reloadKey, setReloadKey] = useState(0);

    // Loads the period's data. State only changes once the answer arrives;
    // a period picked meanwhile cancels the older request.
    useEffect(() => {
        if (!isAuthenticated) return;
        let cancelled = false;
        Promise.all([getJson<Summary>('/summary', days), getJson<Activity[]>('/recent?limit=100', days)])
            .then(([s, r]) => {
                if (cancelled) return;
                setSummary(s);
                setRecent(r);
                setLoading(false);
            })
            .catch((e: ApiError) => {
                if (cancelled) return;
                if (e.status === 401) return navigate('/login');
                setError({ message: e.message, status: e.status ?? 0 });
                setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [isAuthenticated, days, reloadKey, navigate]);

    const pickDays = (d: number) => {
        if (d === days) return;
        setLoading(true);
        setError(null);
        setDays(d);
    };
    const refresh = () => {
        setLoading(true);
        setError(null);
        setReloadKey((k) => k + 1);
    };

    const loadPiece = useCallback((handle: string) => getJson<Activity[]>(`/piece/${encodeURIComponent(handle)}`, days), [days]);

    // The CSV needs the sign-in header, so it's fetched and then saved
    const exportCsv = async () => {
        setExporting(true);
        try {
            const blob = await (await adminFetch('/export.csv', days)).blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `mused-likes-${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (e) {
            setError({ message: (e as Error).message, status: 0 });
        } finally {
            setExporting(false);
        }
    };

    if (authLoading || !isAuthenticated) return null;

    return (
        <AdminLikesView
            days={days}
            onDays={pickDays}
            summary={summary}
            recent={recent}
            loading={loading}
            error={error}
            onRefresh={refresh}
            onExport={exportCsv}
            exporting={exporting}
            loadPiece={loadPiece}
        />
    );
}

// ═════════════════════════════════════════════════════════════════════════════
// View
// ═════════════════════════════════════════════════════════════════════════════
export function AdminLikesView({
                                   days, onDays, summary, recent, loading, error, onRefresh, onExport, exporting, loadPiece,
                               }: {
    days: number;
    onDays: (d: number) => void;
    summary: Summary | null;
    recent: Activity[] | null;
    loading: boolean;
    error: { message: string; status: number } | null;
    onRefresh: () => void;
    onExport: () => void;
    exporting: boolean;
    loadPiece: (handle: string) => Promise<Activity[]>;
}) {
    const [tab, setTab] = useState<Tab>('pieces');
    const [query, setQuery] = useState('');

    const pieces = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = summary?.pieces ?? [];
        return q ? list.filter((p) => `${p.title} ${p.vendor} ${p.handle}`.toLowerCase().includes(q)) : list;
    }, [summary, query]);

    const t = summary?.totals;
    const period = PERIODS.find((p) => p.days === days)?.label ?? '';

    return (
        <div className="lean min-h-screen">
            {/* ── Header ── */}
            <header className="bg-plum-dark text-cream">
                <div className="mx-auto max-w-[1200px] px-5 md:px-6 py-8 md:py-12">
                    <div className="flex items-center justify-between gap-4">
                        <Link to="/" className="lean-label text-[10px] opacity-70 hover:opacity-100">MUSED · Admin</Link>
                        <Link to="/wardrobe" className="lean-label text-[10px] opacity-70 hover:opacity-100">View the wardrobe</Link>
                    </div>
                    <h1 className="lean-display text-[36px] md:text-[56px] leading-none mt-6">Likes</h1>
                    <p className="text-[14px] opacity-80 mt-3 max-w-lg">
                        What visitors love on the lookbook, from their hearts and pre-reserves.
                    </p>
                </div>
            </header>

            {/* ── Controls ── */}
            <div className="sticky top-0 z-30 bg-[#F9F0DC]/95 backdrop-blur border-b border-plum/15">
                <div className="mx-auto max-w-[1200px] px-5 md:px-6 py-3 flex flex-wrap items-center gap-2">
                    <div className="flex gap-1" role="group" aria-label="Period">
                        {PERIODS.map((p) => (
                            <button
                                key={p.days}
                                type="button"
                                onClick={() => onDays(p.days)}
                                aria-pressed={days === p.days}
                                className={`px-3 py-1.5 text-[13px] border transition-colors ${days === p.days ? 'bg-plum text-cream border-plum' : 'border-plum/25 hover:border-plum'}`}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>
                    <div className="ml-auto flex gap-2">
                        <button type="button" onClick={onRefresh} disabled={loading} className="px-3 py-1.5 text-[13px] border border-plum/25 hover:border-plum disabled:opacity-50">
                            {loading ? 'Loading…' : 'Refresh'}
                        </button>
                        <button type="button" onClick={onExport} disabled={exporting || !summary} className="px-3 py-1.5 text-[13px] bg-plum text-cream disabled:opacity-50">
                            {exporting ? 'Exporting…' : 'Export CSV'}
                        </button>
                    </div>
                </div>
            </div>

            <main className="mx-auto max-w-[1200px] px-5 md:px-6 py-8 md:py-10">
                {error && (
                    <div className="mb-8 border border-[#C9614E]/30 bg-[#C9614E]/10 p-4 text-[14px] text-[#9E3F2E]">
                        {error.status === 403 ? 'This page is for MUSED admins. Sign in with an admin account.' : error.message}
                    </div>
                )}

                {/* ── Totals ── */}
                <section aria-label="Totals" className="grid grid-cols-2 md:grid-cols-5 gap-px bg-plum/15 border border-plum/15">
                    <Stat label="Liked pieces" value={t?.activeLikes} hint="Hearts still on" />
                    <Stat label="Pre-reserves" value={t?.activeReserves} />
                    <Stat label="Visitors" value={t?.visitors} hint="Different devices" />
                    <Stat label="Gave their email" value={t?.visitorsWithEmail} />
                    <Stat label="Removed" value={t?.removed} hint="Unliked or un-reserved" />
                </section>
                <p className="lean-label text-[9px] opacity-60 mt-3">{period === 'All time' ? 'All time' : `Activity in the last ${period}`}</p>

                {/* ── Tabs ── */}
                <div className="mt-10 flex items-center gap-6 border-b border-plum/15" role="tablist">
                    {(['pieces', 'brands', 'activity'] as Tab[]).map((k) => (
                        <button
                            key={k}
                            type="button"
                            role="tab"
                            aria-selected={tab === k}
                            onClick={() => setTab(k)}
                            className={`pb-3 -mb-px text-[15px] capitalize border-b-2 transition-colors ${tab === k ? 'border-plum lean-display' : 'border-transparent opacity-60 hover:opacity-100'}`}
                        >
                            {k === 'pieces' ? 'Most loved' : k}
                        </button>
                    ))}
                </div>

                {loading && !summary ? (
                    <Skeleton />
                ) : tab === 'pieces' ? (
                    <section className="mt-6">
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search pieces or brands"
                            className="w-full md:w-80 bg-transparent border border-plum/25 px-3 py-2 text-[14px] focus:outline-none focus:border-plum"
                        />
                        {pieces.length === 0 ? (
                            <Empty text={query ? 'No pieces match that search.' : 'No likes in this period yet.'} />
                        ) : (
                            <ol className="mt-4 divide-y divide-plum/10 border-y border-plum/10">
                                {pieces.map((p) => (
                                    <PieceItem key={p.handle} p={p} rank={(summary?.pieces ?? []).indexOf(p) + 1} max={summary?.pieces[0]?.likes || 1} loadPiece={loadPiece} />
                                ))}
                            </ol>
                        )}
                    </section>
                ) : tab === 'brands' ? (
                    <section className="mt-6">
                        {(summary?.vendors ?? []).length === 0 ? (
                            <Empty text="No likes in this period yet." />
                        ) : (
                            <table className="w-full text-[14px]">
                                <thead>
                                <tr className="lean-label text-[9px] opacity-60 text-left">
                                    <th className="py-2 font-normal">Brand</th>
                                    <th className="py-2 font-normal text-right">Likes</th>
                                    <th className="py-2 font-normal text-right">Pieces liked</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-plum/10 border-y border-plum/10">
                                {summary!.vendors.map((v) => (
                                    <tr key={v.vendor || '—'}>
                                        <td className="py-3 lean-display text-[17px]">{v.vendor || 'No brand'}</td>
                                        <td className="py-3 text-right tabular-nums">{v.likes}</td>
                                        <td className="py-3 text-right tabular-nums opacity-70">{v.pieces}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}
                    </section>
                ) : (
                    <section className="mt-6">
                        {(recent ?? []).length === 0 ? (
                            <Empty text="No activity in this period yet." />
                        ) : (
                            <ul className="divide-y divide-plum/10 border-y border-plum/10">
                                {recent!.map((a, i) => (
                                    <li key={`${a.handle}-${a.visitor}-${a.kind}-${i}`} className="py-3 flex items-baseline justify-between gap-4 text-[14px]">
                                        <span className={a.active ? '' : 'opacity-60'}>
                                            <span className="font-medium">{a.visitor}</span> {verb(a)}{' '}
                                            <Link to={`/wardrobe/${a.handle}`} className="lean-underline">{a.title || a.handle}</Link>
                                            {a.vendor && <span className="opacity-60"> · {a.vendor}</span>}
                                        </span>
                                        <time dateTime={a.lastAt} title={dateTime(a.lastAt)} className="shrink-0 text-[12px] opacity-60">{ago(a.lastAt)}</time>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <p className="lean-label text-[9px] opacity-60 mt-3">Latest 100 · export the CSV for everything</p>
                    </section>
                )}
            </main>
        </div>
    );
}

// ── Pieces ───────────────────────────────────────────────────────────────────
function PieceItem({ p, rank, max, loadPiece }: { p: PieceRow; rank: number; max: number; loadPiece: (h: string) => Promise<Activity[]> }) {
    const [open, setOpen] = useState(false);
    const [people, setPeople] = useState<Activity[] | null>(null);
    const [failed, setFailed] = useState(false);

    const toggle = () => {
        const next = !open;
        setOpen(next);
        if (next && !people) {
            setFailed(false);
            loadPiece(p.handle).then(setPeople).catch(() => setFailed(true));
        }
    };

    return (
        <li>
            <button type="button" onClick={toggle} aria-expanded={open} className="w-full py-4 grid grid-cols-[2rem_1fr_auto] md:grid-cols-[2.5rem_1fr_10rem_5rem_5rem] items-center gap-3 text-left hover:bg-plum/[0.03]">
                <span className="lean-label text-[10px] opacity-50 tabular-nums">{rank}</span>
                <span className="min-w-0">
                    {p.vendor && <span className="block lean-label text-[9px] opacity-60">{p.vendor}</span>}
                    <span className="block lean-display text-[17px] md:text-[19px] leading-snug truncate">{p.title || p.handle}</span>
                    <span className="block text-[12px] opacity-60 mt-0.5">
                        {money(p.price, p.currency)}
                        {p.price !== null && ' · '}last {ago(p.lastAt)}
                    </span>
                </span>
                {/* Bar: likes relative to the most-loved piece */}
                <span className="hidden md:block h-1 bg-plum/10" aria-hidden="true">
                    <span className="block h-1 bg-plum" style={{ width: `${Math.max(4, (p.likes / max) * 100)}%` }} />
                </span>
                <span className="text-right">
                    <span className="block lean-display text-[20px] tabular-nums leading-none">{p.likes}</span>
                    <span className="lean-label text-[8px] opacity-60">{p.likes === 1 ? 'like' : 'likes'}</span>
                </span>
                <span className="hidden md:block text-right opacity-70">
                    <span className="block text-[16px] tabular-nums leading-none">{p.reserves}</span>
                    <span className="lean-label text-[8px] opacity-60">pre-res.</span>
                </span>
            </button>

            {open && (
                <div className="pb-5 pl-[2.75rem] md:pl-[3.25rem] pr-2">
                    {failed ? (
                        <p className="text-[13px] opacity-70">That didn't load. Close and open again.</p>
                    ) : !people ? (
                        <p className="text-[13px] opacity-60">Loading…</p>
                    ) : (
                        <>
                            <ul className="text-[13px] space-y-1.5">
                                {people.map((a, i) => (
                                    <li key={`${a.visitor}-${a.kind}-${a.option}-${i}`} className={`flex justify-between gap-4 ${a.active ? '' : 'opacity-50'}`}>
                                        <span>
                                            {a.email ? <a href={`mailto:${a.email}`} className="lean-underline">{a.email}</a> : a.visitor}
                                            <span className="opacity-60"> · {verb(a)}</span>
                                        </span>
                                        <time dateTime={a.lastAt} title={dateTime(a.lastAt)} className="shrink-0 opacity-60">{ago(a.lastAt)}</time>
                                    </li>
                                ))}
                            </ul>
                            <Link to={`/wardrobe/${p.handle}`} className="inline-block mt-3 text-[13px] lean-underline">View the piece</Link>
                        </>
                    )}
                </div>
            )}
        </li>
    );
}

// ── Small parts ──────────────────────────────────────────────────────────────
function Stat({ label, value, hint }: { label: string; value?: number; hint?: string }) {
    return (
        <div className="bg-[#F9F0DC] p-4 md:p-5">
            <p className="lean-label text-[9px] opacity-60">{label}</p>
            <p className="lean-display text-[30px] md:text-[38px] leading-none mt-2 tabular-nums">{value ?? '–'}</p>
            {hint && <p className="text-[11px] opacity-50 mt-1.5">{hint}</p>}
        </div>
    );
}

function Empty({ text }: { text: string }) {
    return <p className="py-12 text-center lean-display text-[20px] opacity-70">{text}</p>;
}

function Skeleton() {
    return (
        <div className="mt-6 space-y-3" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="h-14 bg-plum/[0.06] animate-pulse" />
            ))}
        </div>
    );
}