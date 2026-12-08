// lean/Mused.tsx
// MUSED is always written in the logo face (Kaldera), wherever it appears in copy.
// <Mused /> for JSX; withMused('…') for copy kept as plain strings.
import { Fragment, type ReactNode } from 'react';

export function Mused() {
    return <span className="font-kaldera not-italic tracking-[0.02em]">MUSED</span>;
}

export function withMused(text: string): ReactNode {
    const parts = text.split(/\bmused\b/i);
    if (parts.length === 1) return text;
    return parts.map((part, i) => (
        <Fragment key={i}>
            {i > 0 && <Mused />}
            {part}
        </Fragment>
    ));
}
