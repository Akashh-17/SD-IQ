import clsx from "clsx";
import { Card } from "../ui";
import { Reveal } from "../../motion";
// What held up and what to revise, side by side. Revisions carry the markup
// red the interview room uses for gaps.
export default function StrengthWeakness({ strengths, weaknesses }: { strengths: string[]; weaknesses: string[] }) {
    const columns = [
        { label: "Holds up", title: "Keep doing this", items: strengths, mark: "bg-accent", empty: "No strengths were recorded in this report." },
        { label: "Revise", title: "Your next edge", items: weaknesses, mark: "bg-danger", empty: "No weaknesses were recorded in this report." }
    ];
    return <Reveal className="report-reveal"><Card className="grid overflow-hidden md:grid-cols-2">{columns.map((column, index) => <section key={column.label} className={clsx("min-w-0 p-6 sm:p-8", index === 1 && "border-t border-border md:border-l md:border-t-0")}>
        <div className="flex items-start justify-between gap-3"><div><p className="report-sheet-label">{column.label}</p><h2 className="text-h3">{column.title}</h2></div><span className="font-mono text-xs text-muted">{column.items.length}</span></div>
        {column.items.length ? <ul className="mt-6 space-y-4">{column.items.map((item, position) => <li key={position} className="flex gap-3"><span aria-hidden="true" className={clsx("mt-[0.55rem] h-[7px] w-[7px] shrink-0 rounded-[1px]", column.mark)} /><span className="whitespace-pre-wrap break-words text-sm leading-relaxed text-text">{item}</span></li>)}</ul> : <p className="mt-5 text-sm leading-relaxed text-muted">{column.empty}</p>}
    </section>)}</Card></Reveal>;
}
