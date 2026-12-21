// lean/CountryPicker.tsx
// "Shipping to: France": the country every price on the site is shown for.
// Changing it re-prices the page and the bag (see market.ts).
import { COUNTRIES, setCountry, useCountry } from './market';
import { hasStorefront } from './shopData';

export function CountryPicker({ className = '' }: { className?: string }) {
    const country = useCountry();
    // Country prices come from Shopify's Storefront API; without its token every
    // price is the base USD one, so there is nothing to choose
    if (!hasStorefront) return null;
    return (
        <label className={`inline-flex items-center gap-2 text-[12px] ${className}`}>
            <span className="opacity-60">Shipping to</span>
            <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="bg-transparent underline underline-offset-4 decoration-plum/30 hover:decoration-plum cursor-pointer focus:outline-none"
                aria-label="Shipping country"
            >
                {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                        {c.name}
                    </option>
                ))}
            </select>
        </label>
    );
}
