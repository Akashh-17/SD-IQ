import type { CSSProperties } from "react";

// The overall score as a drafting scale bar: ten ruled segments from 0 to 10
// (the bar printed on every engineering drawing), filled in blueprint ink up
// to the score, with a marker at the exact value.
export default function ScaleBar({ score }: { score: number | null }) {
    const value = score ?? 0;
    const label = score === null ? "Overall score not recorded" : `Overall score: ${score} out of 10`;
    return <div className="report-scale" role={score === null ? "img" : "meter"} aria-label={label}
        aria-valuemin={score === null ? undefined : 0} aria-valuemax={score === null ? undefined : 10} aria-valuenow={score ?? undefined}>
        <div aria-hidden="true" className="flex items-end gap-5">
            <p className="font-mono text-[56px] leading-[0.85] tracking-[-0.04em] tabular-nums sm:text-[68px]">{score === null ? "—" : value.toFixed(1)}</p>
            <p className="pb-1 font-mono text-xs text-muted">/ 10</p>
        </div>
        <div aria-hidden="true" className="mt-6">
            <div className="report-scale-bar" style={{ "--score": `${value * 10}%` } as CSSProperties}>
                {Array.from({ length: 10 }, (_, index) => <span key={index} className="report-scale-segment" />)}
                {score !== null && <span className="report-scale-fill" />}
                {score !== null && <span className="report-scale-marker" />}
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[9px] text-muted">{[0, 2, 4, 6, 8, 10].map(tick => <span key={tick}>{tick}</span>)}</div>
        </div>
    </div>;
}
