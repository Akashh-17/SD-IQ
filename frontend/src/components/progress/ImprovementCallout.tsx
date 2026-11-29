import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { AnimatedNumber } from "../../motion";
import { Card } from "../ui";
import { improvement, scoreTrend, type HistoryItem } from "../history/history.model";

export default function ImprovementCallout({ history }: { history: HistoryItem[] }) {
    const delta = improvement(history);
    const trend = scoreTrend(history);
    // No icon for "no change": a minus-shaped icon next to 0.0 reads as "-0.0"
    const Icon = delta === null || delta === 0 ? null : delta > 0 ? ArrowUpRight : ArrowDownRight;
    return <Card className="flex flex-wrap items-center justify-between gap-6 border-l-2 !border-l-accent p-6 sm:p-8"><div><p className="sheet-label">Change since your first interview</p><h2 className="text-h3">{delta === null ? "Not enough interviews to compare yet" : delta > 0 ? "Your score has gone up" : delta < 0 ? "Your score has gone down" : "Your score has held steady"}</h2><p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{delta === null ? "Complete two scored interviews to compare your latest score with your first." : "Latest overall score minus your first overall score. Different problems and interview levels can change the difficulty of the comparison."}</p></div>
        <div className="min-w-0"><div className={`flex items-center gap-2 ${delta !== null && delta < 0 ? "text-warning" : "text-accent"}`}>{Icon && <Icon size={25} aria-hidden="true" />}<p className="font-mono text-4xl tracking-tight">{delta !== null ? <AnimatedNumber value={delta} decimals={1} prefix={delta > 0 ? "+" : ""} /> : "—"}</p></div><p className="mt-2 font-mono text-[10px] text-muted">{delta !== null ? "since your first interview" : `${trend.length} of 2 scored sessions`}</p></div>
    </Card>;
}
