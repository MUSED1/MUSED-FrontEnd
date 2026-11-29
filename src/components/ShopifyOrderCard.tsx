// components/ShopifyOrderCard.tsx
// Shared by the confirmation page, My Orders and Profile: how a shop order
// (checked out through Shopify) is shown.
import { Check, CreditCard, ExternalLink, Package, Truck } from 'lucide-react';

export interface ShopOrderItem {
    variantId: string;
    title: string | null;
    variantTitle: string | null;
    vendor: string | null;
    image: string | null;
    quantity: number;
    price: number | null;
}

export interface ShopOrder {
    id: string;
    status: 'pending' | 'paid' | 'cancelled';
    orderName: string;
    invoiceUrl: string | null;
    items: ShopOrderItem[];
    shippingTitle: string | null;
    shippingAddress?: {
        firstName?: string;
        lastName?: string;
        address1?: string;
        address2?: string;
        city?: string;
        province?: string;
        provinceCode?: string;
        zip?: string;
        countryCode?: string;
    };
    totals: { subtotal: number; shipping: number; tax: number; total: number; currency: string };
    fulfillmentStatus: string;
    tracking: { company: string | null; number: string | null; url: string | null }[];
    createdAt: string;
    paidAt?: string | null;
}

export const formatShopMoney = (amount: number | string | null | undefined, currency = 'USD') =>
    new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(Number(amount ?? 0));

export const formatShopDate = (iso?: string | null) =>
    iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '';

// 1 = being prepared, 2 = shipped (0 = paid is always complete once we get here)
const stageIndex = (o: ShopOrder) => (o.fulfillmentStatus === 'FULFILLED' ? 2 : 1);

export const shopOrderStatusLabel = (o: ShopOrder) => {
    if (o.status === 'pending') return 'Awaiting payment';
    if (o.status === 'cancelled') return 'Cancelled';
    if (o.fulfillmentStatus === 'FULFILLED') return 'Shipped';
    if (o.fulfillmentStatus === 'PARTIALLY_FULFILLED') return 'Partially shipped';
    return 'Paid · preparing your order';
};

const STAGES = [
    { label: 'Paid', icon: CreditCard },
    { label: 'Preparing', icon: Package },
    { label: 'Shipped', icon: Truck }
];

// Paid → Preparing → Shipped. Shows a plain message instead when unpaid or cancelled.
export function ShopOrderProgress({ order, compact = false }: { order: ShopOrder; compact?: boolean }) {
    if (order.status === 'pending') {
        return (
            <p className="rounded-2xl bg-[#C9A96E]/15 p-3 text-sm text-plum-dark">
                Waiting for payment. Your order is placed once the payment goes through.
            </p>
        );
    }
    if (order.status === 'cancelled') {
        return <p className="rounded-2xl bg-[#C9614E]/10 p-3 text-sm text-[#C9614E]">This order was cancelled.</p>;
    }

    const current = stageIndex(order);
    const size = compact ? 'h-8 w-8' : 'h-9 w-9';
    return (
        <div className="flex items-center">
            {STAGES.map(({ label, icon: Icon }, i) => {
                const complete = i <= current;
                return (
                    <div key={label} className="flex flex-1 items-center last:flex-none">
                        <div className="flex flex-col items-center">
                            <div
                                className={`flex ${size} items-center justify-center rounded-full border transition-colors ${
                                    complete
                                        ? 'border-plum-dark bg-plum-dark text-cream'
                                        : 'border-plum-dark/15 bg-white text-plum/30'
                                }`}
                            >
                                {i === 0 ? <Check size={compact ? 14 : 16} /> : <Icon size={compact ? 14 : 16} />}
                            </div>
                            <span
                                className={`mt-2 max-w-[70px] text-center text-[11px] font-medium leading-tight ${
                                    complete ? 'text-plum-dark' : 'text-plum/40'
                                }`}
                            >
                                {label}
                            </span>
                        </div>
                        {i < STAGES.length - 1 && (
                            <div className={`mx-1 mb-5 h-px flex-1 ${i < current ? 'bg-plum-dark' : 'bg-plum-dark/10'}`} />
                        )}
                    </div>
                );
            })}
        </div>
    );
}

export function ShopifyOrderCard({ order }: { order: ShopOrder }) {
    const currency = order.totals?.currency || 'USD';
    const a = order.shippingAddress;

    return (
        <div className="rounded-[1.75rem] border border-plum-dark/8 bg-white p-5 shadow-[0_8px_24px_rgba(61,16,40,0.06)]">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                <div>
                    <h3 className="font-kaldera text-xl text-plum-dark">Order {order.orderName}</h3>
                    <p className="text-xs text-plum/40">Placed {formatShopDate(order.createdAt)}</p>
                </div>
                <span className="rounded-full bg-plum-dark/6 px-3 py-1 text-xs text-plum-dark">
                    {shopOrderStatusLabel(order)}
                </span>
            </div>

            <div className="mb-5">
                <ShopOrderProgress order={order} />
            </div>

            {order.status === 'pending' && order.invoiceUrl && (
                <a
                    href={order.invoiceUrl}
                    className="mb-5 inline-flex items-center gap-2 rounded-full bg-plum-dark px-5 py-2.5 text-sm text-cream transition-colors hover:bg-plum-dark/90"
                >
                    <CreditCard size={15} /> Complete payment
                </a>
            )}

            <div className="divide-y divide-plum-dark/6">
                {order.items.map(item => (
                    <div key={item.variantId} className="flex items-center gap-3 py-3">
                        {item.image ? (
                            <img src={item.image} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                        ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-plum-dark/5">
                                <Package size={18} className="text-plum-dark/30" />
                            </div>
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm text-plum-dark">{item.title}</p>
                            <p className="text-xs text-plum/50">
                                {[item.vendor, item.variantTitle].filter(Boolean).join(' · ')}
                                {item.vendor || item.variantTitle ? ' · ' : ''}Qty {item.quantity}
                            </p>
                        </div>
                        {item.price != null && (
                            <span className="shrink-0 text-sm text-plum-dark">
                                {formatShopMoney(item.price * item.quantity, currency)}
                            </span>
                        )}
                    </div>
                ))}
            </div>

            {order.tracking.length > 0 && (
                <div className="mt-4 space-y-2">
                    {order.tracking.map((t, i) => (
                        <div key={`${t.number}-${i}`} className="rounded-2xl bg-plum-dark/[0.03] p-3 text-sm">
                            <p className="text-xs text-plum/40">Tracking</p>
                            <p className="font-medium text-plum-dark">
                                {t.company ? `${t.company} · ` : ''}
                                {t.number || 'Tracking link'}
                            </p>
                            {t.url && (
                                <a
                                    href={t.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-0.5 inline-flex items-center gap-1 text-xs text-plum underline"
                                >
                                    Track package <ExternalLink size={11} />
                                </a>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-4 space-y-1 border-t border-plum-dark/10 pt-3 text-sm text-plum-dark">
                <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatShopMoney(order.totals.subtotal, currency)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Shipping{order.shippingTitle ? ` · ${order.shippingTitle}` : ''}</span>
                    <span>{order.totals.shipping === 0 ? 'Free' : formatShopMoney(order.totals.shipping, currency)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Tax</span>
                    <span>{formatShopMoney(order.totals.tax, currency)}</span>
                </div>
                <div className="flex justify-between font-medium">
                    <span>Total</span>
                    <span>{formatShopMoney(order.totals.total, currency)}</span>
                </div>
            </div>

            {a && (
                <p className="mt-4 text-xs text-plum/50">
                    Ships to {[a.firstName, a.lastName].filter(Boolean).join(' ')}, {[a.address1, a.address2].filter(Boolean).join(' ')},{' '}
                    {[a.city, a.province || a.provinceCode, a.zip, a.countryCode].filter(Boolean).join(' ')}
                </p>
            )}
        </div>
    );
}