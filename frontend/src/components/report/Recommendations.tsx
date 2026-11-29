import { useId, useState } from "react";
import clsx from "clsx";
import { Check, ListChecks } from "lucide-react";
import { Button, Card, EmptyState } from "../ui";
import { Reveal } from "../../motion";
// Revisions to make on the next attempt; tick them off as you practice.
export default function Recommendations({ recommendations }: { recommendations: string[] }) {
    const [checked, setChecked] = useState<Set<number>>(() => new Set());
    const id = useId();
    const toggle = (index: number) => setChecked(previous => { const next = new Set(previous); if (next.has(index)) next.delete(index); else next.add(index); return next; });
    return <Reveal className="report-reveal"><Card className="overflow-hidden">
        <div className="report-sheet-head"><div><p className="report-sheet-label">Revisions</p><h2 className="text-h3">For your next attempt</h2></div>{recommendations.length > 0 && <span className="font-mono text-xs text-muted">{checked.size}/{recommendations.length} checked</span>}</div>
        {recommendations.length ? <ul className="divide-y divide-border">{recommendations.map((item, index) => <li key={index}><Button variant="ghost" fullWidth role="checkbox" aria-checked={checked.has(index)} aria-labelledby={id + index} className="!min-h-14 !items-start !justify-start !gap-4 !rounded-none !px-6 !py-4 text-left sm:!px-8" onClick={() => toggle(index)}>
            <span aria-hidden="true" className={clsx("mt-1 inline-flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[2px] border", checked.has(index) ? "border-accent bg-accent text-on-accent" : "border-base-600")}>{checked.has(index) && <Check size={11} strokeWidth={3} />}</span>
            <span id={id + index} className={clsx("whitespace-pre-wrap break-words text-sm font-normal leading-relaxed", checked.has(index) ? "text-muted line-through" : "text-text")}>{item}</span>
        </Button></li>)}</ul> : <div className="p-6"><EmptyState icon={ListChecks} title="No next steps recorded" description="You can revisit the stage feedback to choose what to practice next." /></div>}
    </Card></Reveal>;
}
