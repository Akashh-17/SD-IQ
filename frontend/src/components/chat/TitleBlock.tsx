import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Check } from "lucide-react";
import ElapsedTimer from "./ElapsedTimer";
import { sheets, type RoomSnapshot, type SheetState } from "./room.context";

const pad = (value: number) => String(value).padStart(2, "0");
const STATE_LABEL: Record<SheetState, string> = { done: "done", current: "current stage", ended: "ended here", upcoming: "not started" };

// The interview room's drafting title block: every engineering drawing has
// one in its corner (project, sheet number, date). Here each cell is real
// interview state: the problem, level, which of the seven stages ("sheets")
// you're on, the current stage's checklist, and elapsed time.
export default function TitleBlock({ snapshot, onDeadline }: { snapshot: RoomSnapshot | null; onDeadline: () => void }) {
    const { stages, index, completed, criteria } = sheets(snapshot);
    const current = index >= 0 ? stages[index] : undefined;
    const announcement = useCoveredAnnouncement(criteria);
    const covered = criteria.filter(criterion => criterion.done).length;
    return <dl className="title-block" aria-label="Interview details">
        <div className="tb-cell tb-problem">
            <dt className="tb-label">Problem</dt>
            <dd className="truncate font-display text-[15px] font-semibold leading-tight">{snapshot?.interview?.title || "System design interview"}</dd>
        </div>
        {snapshot?.interview?.difficulty && <div className="tb-cell tb-level">
            <dt className="tb-label">Level</dt>
            <dd className="font-mono text-[13px]">{snapshot.interview.difficulty}</dd>
        </div>}
        <div className="tb-cell tb-sheet">
            <dt className="tb-label">Sheet</dt>
            <dd className="flex min-w-0 items-center gap-3">
                <span className="font-mono text-[13px] tabular-nums">{index >= 0 ? pad(index + 1) : "--"}<span className="text-muted"> / {pad(stages.length)}</span></span>
                <span className="min-w-0">
                    <span className="block truncate text-xs font-medium">{current ? `${current.name}${completed ? " · ended" : ""}` : "Connecting…"}</span>
                    <ol aria-label="Interview stages" className="mt-1 flex gap-[3px]">
                        {stages.map(stage => <li key={stage.name} title={stage.name} aria-current={stage.state === "current" ? "step" : undefined}>
                            <span className="sr-only">{stage.name}: {STATE_LABEL[stage.state]}</span>
                            <span aria-hidden="true" className={clsx("block h-[5px] w-4 rounded-[1px]", {
                                "bg-accent": stage.state === "done",
                                "bg-accent/45 outline outline-1 outline-accent": stage.state === "current",
                                "bg-muted/60": stage.state === "ended",
                                "bg-border": stage.state === "upcoming"
                            })} />
                        </li>)}
                    </ol>
                </span>
            </dd>
        </div>
        <div className="tb-cell tb-criteria">
            <dt className="tb-label">Checklist{criteria.length ? <span className="ml-1.5 tabular-nums">{covered}/{criteria.length}</span> : null}</dt>
            <dd className="min-w-0">
                {criteria.length
                    ? <ul aria-label={`${current?.name ?? "Stage"} checklist`} className="tb-checklist">
                        {criteria.map(criterion => <li key={criterion.name} data-done={criterion.done} className={clsx("tb-check", criterion.done ? "text-text" : "text-muted")}>
                            <span aria-hidden="true" className="tb-check-mark">{criterion.done && <Check size={10} strokeWidth={3} />}</span>
                            <span className="truncate">{criterion.name}</span>
                            <span className="sr-only">{criterion.done ? ", covered" : ", to cover"}{criterion.required ? "" : ", optional"}</span>
                        </li>)}
                    </ul>
                    : <span className="text-xs text-muted">{completed ? "Interview ended" : "Appears with the first question"}</span>}
                <span role="status" aria-live="polite" className="sr-only">{announcement}</span>
            </dd>
        </div>
        <div className="tb-cell tb-time">
            <dt className="tb-label">Time</dt>
            <dd><ElapsedTimer bare startedAt={snapshot?.interview?.startedAt} onDeadline={onDeadline} /></dd>
        </div>
    </dl>;
}

// Announces checklist items the moment they're covered (screen readers)
function useCoveredAnnouncement(criteria: { name: string; done: boolean }[]) {
    const [message, setMessage] = useState("");
    const previous = useRef<Set<string> | null>(null);
    const key = criteria.filter(criterion => criterion.done).map(criterion => criterion.name).join("\u0000");
    useEffect(() => {
        const done = new Set(key ? key.split("\u0000") : []);
        const added = previous.current ? [...done].filter(name => !previous.current?.has(name)) : [];
        previous.current = done;
        if (added.length) setMessage(`Covered: ${added.join(", ")}`);
    }, [key]);
    return message;
}
