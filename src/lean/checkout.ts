// lean/checkout.ts
// Talks to the backend's checkout (routes/shopify.js): prices the bag for an
// address, then creates the order and its Shopify payment link. Prices, stock
// and shipping are all worked out there, never taken from the browser.
import axios from 'axios';
import { API_CONFIG } from '../utils/api';
import { bag, type BagLine } from './bag';

const API = API_CONFIG.baseURL;

export interface Address {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    address1: string;
    city: string;
    provinceCode: string;
    zip: string;
    countryCode: string;
}

interface Service {
    service: string;
    title: string;
    amount: string;
    free: boolean;
    transit: string | null;
}

export interface Quote {
    blocked: { vendor: string; reason: string; message: string; variantId?: string }[];
    brandShipping: {
        vendor: string;
        brandKey: string;
        service: string;
        title: string;
        amount: string;
        choices: Service[];
        dutiesNotice: string | null;
    }[];
    currency: string;
    subtotal: string;
    shipping: string;
    importFees: string;
    tax: string;
    total: string;
}

/** Service picked per brand ({ yasoli: 'Express Shipping' }); empty = cheapest */
export type Services = Record<string, string>;

const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });
const body = (lines: BagLine[], a: Address, services: Services) => {
    const { email, ...address } = a;
    return { items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })), brandServices: services, email, address };
};

export async function getQuote(lines: BagLine[], a: Address, services: Services): Promise<Quote> {
    const res = await axios.post(`${API}/shopify/shipping-rates`, body(lines, a, services), { headers: headers() });
    return res.data.quote;
}

export async function createCheckout(lines: BagLine[], a: Address, services: Services): Promise<{ checkoutUrl: string; orderRef: string | null }> {
    const res = await axios.post(`${API}/shopify/checkout`, body(lines, a, services), { headers: headers() });
    if (res.data.orderRef) rememberOrder(res.data.orderRef);
    return res.data;
}

export const isSignedOut = (err: unknown) => axios.isAxiosError(err) && err.response?.status === 401;

export const errorText = (err: unknown) =>
    (axios.isAxiosError(err) && (err.response?.data as { message?: string } | undefined)?.message) ||
    'Something went wrong. Please try again.';

// The bag is emptied once its order is paid, not before: a shopper who leaves
// the payment page still finds their pieces.
const ORDER_KEY = 'mused-checkout';

function rememberOrder(ref: string) {
    try {
        localStorage.setItem(ORDER_KEY, ref);
    } catch {
        /* private mode: the bag simply stays */
    }
}

/** Called when an order shows as paid: takes its pieces out of the bag, once */
export function clearPaidOrder(order: { id: string; items: { variantId: string }[] }) {
    try {
        if (localStorage.getItem(ORDER_KEY) !== order.id) return;
        localStorage.removeItem(ORDER_KEY);
    } catch {
        return;
    }
    order.items.forEach((i) => bag.remove(i.variantId));
}
