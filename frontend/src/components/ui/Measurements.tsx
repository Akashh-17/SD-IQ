import type { CSSProperties, ReactNode } from "react";
import clsx from "clsx";
import { CountUp } from "../../motion/CountUp";
import Card from "./Card";

export interface Measurement {
    label: string;
    // A number counts up; text (or null, shown as "—") is shown as is
    value: number | string | null;
    decimals?: number;
    suffix?: string;
    detail?: ReactNode;
}

// A row of figures in one ruled strip, like the dimensions block of a
// drawing: label over a mono value, cells divided by hairlines. Replaces
// separate KPI cards with decorative icons.
export function Measurements({ items, className }: { items: Measurement[]; className?: string }) {
    return <Card className={clsx("overflow-hidden", className)}>
        <dl className="measurements" style={{ "--cells": items.length } as CSSProperties}>
            {items.map(item => <div key={item.label} className="min-w-0">
                <dt className="sheet-label !mb-0">{item.label}</dt>
                <dd className={clsx("mt-3", typeof item.value === "string" ? "font-display text-[15px] font-semibold leading-tight [font-stretch:112%] [overflow-wrap:normal] sm:text-[22px]" : "truncate font-mono text-[28px] leading-none tracking-[-0.04em] tabular-nums")}>
                    {typeof item.value === "number" ? <CountUp value={item.value} decimals={item.decimals} suffix={item.suffix} /> : item.value ?? "—"}
                </dd>
                {item.detail && <p className="mt-2.5 text-[11px] leading-snug text-muted">{item.detail}</p>}
            </div>)}
        </dl>
    </Card>;
}

export default Measurements;
