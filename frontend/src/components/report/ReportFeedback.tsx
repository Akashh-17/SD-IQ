import { useNavigate } from "react-router-dom";
import clsx from "clsx";
import { Check } from "lucide-react";
import { Button, Card } from "../ui";
import { Reveal } from "../../motion";
export type ReportPhase = "generating" | "failed" | "ready" | "missing" | "unauthorized";

const STEPS = ["Analyzing answers", "Scoring stages", "Writing feedback"];

// What the report page shows before the drawing set is ready: in progress,
// failed, not found, or signed out. Same sheet styling as the report itself.
export default function ReportFeedback({ phase, step, notice, retrying, onRetry }: { phase: ReportPhase; step: number; notice: string; retrying: boolean; onRetry: () => void }) {
    const navigate = useNavigate();
    const title = phase === "failed" ? "Report generation failed" : phase === "missing" ? "Report not found." : phase === "unauthorized" ? "Sign in to view this report" : "Generating your report";
    const label = phase === "generating" ? "Drawing set · in progress" : phase === "failed" ? "Drawing set · not issued" : "Interview report";
    return <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col justify-center"><Reveal className="report-reveal"><Card className="overflow-hidden">
        <div className={clsx("p-6 sm:p-9", phase === "failed" && "border-l-2 border-danger")}>
            <p className="report-sheet-label">{label}</p>
            <h1 className="text-h2">{title}</h1>
            <p className="mt-4 text-sm leading-relaxed text-muted">{phase === "generating" ? "Your interview is saved. The report usually takes under a minute." : phase === "failed" ? "Your interview is saved. Retry the report without repeating your answers." : phase === "unauthorized" ? "Your session can’t open this report. Sign in with the account that completed the interview." : "The link may be unavailable, or this report belongs to a different account. You can find your reports in interview history."}</p>
            {notice && <p role={phase === "failed" ? "alert" : "status"} className={clsx("mt-5 text-xs leading-relaxed", phase === "failed" ? "text-danger" : "text-muted")}>{notice}</p>}
            {phase !== "generating" && <div className="mt-7 flex flex-wrap gap-3">{phase === "failed" && <Button loading={retrying} onClick={onRetry}>Retry report generation</Button>}{phase === "unauthorized" && <Button onClick={() => navigate("/login")}>Sign in</Button>}<Button variant="secondary" onClick={() => navigate("/history")}>Back to interview history</Button></div>}
        </div>
        {phase === "generating" && <div className="border-t border-border px-6 py-5 sm:px-9">
            <ol aria-label="Report preparation steps" aria-live="polite" className="space-y-3">{STEPS.map((label, index) => {
                const state = index < step ? "done" : index === step ? "current" : "upcoming";
                return <li key={label} aria-current={state === "current" ? "step" : undefined} className={clsx("flex items-center gap-3 text-sm", state === "upcoming" ? "text-muted" : "text-text")}>
                    <span aria-hidden="true" className={clsx("inline-flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[2px] border", state === "done" ? "border-accent bg-accent text-on-accent" : state === "current" ? "border-accent" : "border-base-600")}>{state === "done" ? <Check size={11} strokeWidth={3} /> : state === "current" ? <span className="h-[5px] w-[5px] rounded-[1px] bg-accent motion-safe:animate-pulse" /> : null}</span>
                    <span>{label}</span><span className="sr-only">{state === "done" ? ", done" : state === "current" ? ", in progress" : ""}</span>
                </li>;
            })}</ol>
            <p className="mt-5 font-mono text-[10px] leading-relaxed text-muted">These steps are a guide; the report is written in one pass.</p>
        </div>}
    </Card></Reveal></div>;
}
