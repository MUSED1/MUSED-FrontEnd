// lean/MusedLogo.tsx
// The MUSED 852 logo: MUSED in Kaldera with 852 centred beneath it at about
// half the cap height, as in the master logo file. Set as text so it stays
// sharp at any size; size it with font-size on the wrapper (className).
interface Props {
    className?: string;
    /** Accessible name; the header link already says where it goes */
    label?: string;
}

export function MusedLogo({ className = '', label = 'MUSED 852' }: Props) {
    return (
        <span className={`inline-flex flex-col items-center font-kaldera leading-none ${className}`} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
            <span aria-hidden="true" className="tracking-[0.02em]">MUSED</span>
            <span aria-hidden="true" className="text-[0.48em] mt-[0.22em] tracking-[0.04em]">852</span>
        </span>
    );
}
