// components/ShopifyOrderConfirmation.tsx
//
// Route: /order-confirmation/:ref
//
// The customer pays on Shopify's page (usually in a second tab). This page stays
// open in the original tab, checks the order every few seconds, and switches to
// a confirmation as soon as Shopify reports it paid. If they close it, the same
// order is in My Orders.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle2, CreditCard, Loader2, RefreshCw } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { useAuth } from '../hooks/useAuth';
import { clearPaidOrder } from '../lean/checkout';
import { ShopifyOrderCard, type ShopOrder } from './ShopifyOrderCard';

const API_URL = import.meta.env.VITE_API_URL?.replace('/auth', '') || 'https://mused-backend.onrender.com/api';
const POLL_EVERY_MS = 4000;
const POLL_FOR_MS = 30 * 60 * 1000; // stop checking by itself after 30 minutes

export function ShopifyOrderConfirmation() {
    const { ref } = useParams<{ ref: string }>();
    const navigate = useNavigate();
    const { isAuthenticated, loading: authLoading, user } = useAuth();

    const [order, setOrder] = useState<ShopOrder | null>(null);
    const [error, setError] = useState('');
    const [checking, setChecking] = useState(false);
    const startedAt = useRef(Date.now());

    useEffect(() => {
        if (!authLoading && !isAuthenticated) navigate('/login');
    }, [authLoading, isAuthenticated, navigate]);

    // Returns the order, or null if it couldn't be read this time.
    const fetchOrder = useCallback(async (): Promise<ShopOrder | null> => {
        if (!ref) return null;
        try {
            const res = await axios.get(`${API_URL}/shopify/orders/${ref}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setOrder(res.data.data);
            setError('');
            if (res.data.data.status === 'paid') clearPaidOrder(res.data.data);
            return res.data.data as ShopOrder;
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                setError("We couldn't find this order.");
            }
            // Anything else (network blip) is retried by the next poll.
            return null;
        }
    }, [ref]);

    // Keep checking while the order is unpaid
    useEffect(() => {
        if (!isAuthenticated || !ref) return;
        let stopped = false;
        let timer: ReturnType<typeof setTimeout>;

        const tick = async () => {
            const o = await fetchOrder();
            if (stopped) return;
            const waiting = !o || o.status === 'pending';
            const notFound = !o && !!document.getElementById('order-not-found');
            if (waiting && !notFound && Date.now() - startedAt.current < POLL_FOR_MS) {
                timer = setTimeout(tick, POLL_EVERY_MS);
            }
        };
        tick();

        return () => {
            stopped = true;
            clearTimeout(timer);
        };
    }, [isAuthenticated, ref, fetchOrder]);

    const checkNow = async () => {
        setChecking(true);
        await fetchOrder();
        setChecking(false);
    };

    if (authLoading || !isAuthenticated) return null;

    return (
        <div className="font-sans">
            <Header />
            <main className="min-h-screen bg-white pb-12 pt-28 md:pt-32">
                <div className="container mx-auto max-w-2xl px-4">
                    {error ? (
                        <div id="order-not-found" className="py-16 text-center">
                            <p className="text-plum-dark">{error}</p>
                            <Link to="/my-orders" className="mt-4 inline-block text-sm text-plum underline">
                                Go to My Orders
                            </Link>
                        </div>
                    ) : !order ? (
                        <div className="py-16 text-center">
                            <Loader2 className="mx-auto h-8 w-8 animate-spin text-plum-dark" />
                        </div>
                    ) : order.status === 'paid' ? (
                        <>
                            <div className="mb-8 text-center">
                                <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-plum-dark" />
                                <h1 className="font-kaldera text-3xl text-plum-dark">Thank you, your order is confirmed</h1>
                                <p className="mt-2 text-sm text-plum/60">
                                    Order {order.orderName} is paid
                                    {user?.email ? `. A confirmation email is on its way to ${user.email}.` : '.'} You can follow
                                    it any time from My Orders.
                                </p>
                            </div>

                            <ShopifyOrderCard order={order} />

                            <div className="mt-8 flex flex-wrap justify-center gap-3">
                                <Link
                                    to="/my-orders"
                                    className="rounded-full bg-plum-dark px-6 py-3 text-sm text-cream transition-colors hover:bg-plum-dark/90"
                                >
                                    View my orders
                                </Link>
                                <Link
                                    to="/shop"
                                    className="rounded-full border border-plum-dark/20 px-6 py-3 text-sm text-plum-dark transition-colors hover:bg-plum-dark/5"
                                >
                                    Keep shopping
                                </Link>
                            </div>
                        </>
                    ) : order.status === 'cancelled' ? (
                        <div className="py-16 text-center">
                            <h1 className="font-kaldera text-3xl text-plum-dark">This order was cancelled</h1>
                            <Link to="/my-orders" className="mt-4 inline-block text-sm text-plum underline">
                                Go to My Orders
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="mb-8 text-center">
                                <Loader2 className="mx-auto mb-3 h-10 w-10 animate-spin text-plum-dark" />
                                <h1 className="font-kaldera text-3xl text-plum-dark">Waiting for your payment</h1>
                                <p className="mt-2 text-sm text-plum/60">
                                    Finish paying on the Shopify page. This page updates by itself as soon as the payment
                                    goes through, so you can leave it open.
                                </p>
                            </div>

                            <ShopifyOrderCard order={order} />

                            <div className="mt-8 flex flex-wrap justify-center gap-3">
                                {order.invoiceUrl && (
                                    <a
                                        href={order.invoiceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-full bg-plum-dark px-6 py-3 text-sm text-cream transition-colors hover:bg-plum-dark/90"
                                    >
                                        <CreditCard size={15} /> Open payment page
                                    </a>
                                )}
                                <button
                                    onClick={checkNow}
                                    disabled={checking}
                                    className="inline-flex items-center gap-2 rounded-full border border-plum-dark/20 px-6 py-3 text-sm text-plum-dark transition-colors hover:bg-plum-dark/5 disabled:opacity-40"
                                >
                                    <RefreshCw size={15} className={checking ? 'animate-spin' : ''} />
                                    I've paid, check again
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}