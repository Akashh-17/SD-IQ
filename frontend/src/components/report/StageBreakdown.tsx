import { useId, useState, type CSSProperties } from "react";
import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { Button, Card, ProgressBar } from "../ui";
import { Reveal } from "../../motion";
import { sheetIndex, type StageResult } from "./report.model";

const pad = (value: number) => String(value).padStart(2, "0");

export default function StageBreakdown({ stages }: { stages: StageResult[] }) {
    const [expanded, setExpanded] = useState<Set<number>>(() => new Set());
    const [visible, setVisible] = useState(false);
    const id = useId();
    const sheets = sheetIndex(stages);
    const toggle = (index: number) => setExpanded(previous => { const next = new Set(previous); if (next.has(index)) next.delete(index); else next.add(index); return next; });
    return <Reveal className="report-reveal" onViewportEnter={() => setVisible(true)}><Card className={clsx("overflow-hidden", visible && "report-stage-animate")}>
        <div className="report-sheet-head"><div><p className="report-sheet-label">Sheet index</p><h2 className="text-h3">Stage by stage</h2></div><p className="max-w-xs text-xs leading-relaxed text-muted">Scores average every answer evaluated in that stage.<span className="report-no-print"> Open a sheet for its feedback.</span></p></div>
        <ol className="divide-y divide-border">{sheets.map((stage, index) => <li key={stage.name + index} className={clsx("report-stage-fill px-6 py-4 sm:px-8", !stage.reached && "text-muted")} style={{ "--report-delay": `${index * 55}ms` } as CSSProperties}>
            {stage.reached ? <>
                <Button variant="ghost" fullWidth className="!min-h-10 !justify-between !rounded-control !p-0 text-left hover:!bg-transparent" aria-expanded={expanded.has(index)} aria-controls={id + index} onClick={() => toggle(index)}>
                    <span className="flex min-w-0 items-center gap-4"><span className="font-mono text-[11px] text-muted">{pad(index + 1)}</span><span className="break-words text-sm font-medium text-text">{stage.name}</span></span>
                    <span className="flex shrink-0 items-center gap-4"><span className="font-mono text-sm tabular-nums text-text">{stage.score === null ? "—" : stage.score.toFixed(1)}<span className="ml-0.5 text-[10px] text-muted">/10</span></span><ChevronDown size={14} aria-hidden="true" className={clsx("report-no-print text-muted transition-transform motion-reduce:transition-none", expanded.has(index) && "rotate-180")} /></span>
                </Button>
                {stage.score !== null ? <div className="report-stage-bar mt-2 pl-9"><ProgressBar value={stage.score} max={10} label={`${stage.name} score`} showValue={false} hideLabel /></div> : <p className="mt-1 pl-9 font-mono text-[10px] text-muted">Reached, but no answer was scored</p>}
                <div id={id + index} hidden={!expanded.has(index)} className="report-expand ml-9 mt-3 border-l-2 border-accent pl-4"><p className="whitespace-pre-wrap text-xs leading-[1.85] text-muted">{stage.feedback || "No feedback was saved for this stage."}</p></div>
            </> : <div className="flex min-h-10 items-center justify-between gap-4"><span className="flex min-w-0 items-center gap-4"><span className="font-mono text-[11px]">{pad(index + 1)}</span><span className="break-words text-sm">{stage.name}</span></span><span className="font-mono text-[10px] uppercase tracking-[0.12em]">Not reached</span></div>}
        </li>)}</ol>
    </Card></Reveal>;
}
