// lean/CountryPicker.tsx
// "Shipping to 🇫🇷 France · €": the country every price on the site is shown
// for. Opens "Where are you shopping?" (CountryModal) to change it.
import { countryName, currencyOf, flagOf, openCountryPicker, useCountry } from './market';
import { hasStorefront } from './shopData';

export function CountryPicker({ className = '' }: { className?: string }) {
    const country = useCountry();
    // Country prices come from Shopify's Storefront API; without its token every
    // price is the base USD one, so there is nothing to choose
    if (!hasStorefront) return null;
    return (
        <button
            type="button"
            onClick={() => openCountryPicker(true)}
            className={`inline-flex items-center gap-2 text-[12px] ${className}`}
            aria-label={`Shipping to ${countryName(country)}. Change country`}
        >
            <span className="opacity-60">Shipping to</span>
            <span className="underline underline-offset-4 decoration-plum/30 hover:decoration-plum">
                <span aria-hidden="true">{flagOf(country)} </span>
                {countryName(country)} · {currencyOf(country).symbol}
            </span>
        </button>
    );
}
