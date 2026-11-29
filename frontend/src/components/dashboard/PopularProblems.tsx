import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { startInterview } from "../../services/interview.service";
import { Button, Card } from "../ui";
import type { HistoryItem } from "../history/history.model";
import { recommendProblem } from "./recommendation";

export default function PopularProblems({ history }: { history: HistoryItem[] }) {
    const navigate = useNavigate();
    const choice = recommendProblem(history);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const mounted = useRef(true);
    const pending = useRef(false);
    useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    async function practice() {
        if (pending.current) return;
        pending.current = true;
        setLoading(true);
        setError(false);
        try {
            const result = await startInterview(choice.id, choice.level);
            if (!result?.interviewId) throw new Error("Interview unavailable");
            if (mounted.current) navigate(`/interview/${encodeURIComponent(result.interviewId)}`);
        } catch { if (mounted.current) setError(true); }
        finally { pending.current = false; if (mounted.current) setLoading(false); }
    }
    return <Card className="min-w-0 p-6">
        <p className="sheet-label">Suggested next</p>
        <h2 className="text-h3">{choice.weakest ? `Work on ${choice.weakest.stage.toLowerCase()}` : "A good first problem"}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">{choice.weakest ? `Your ${choice.weakest.stage} average is ${choice.weakest.score.toFixed(1)}/10. Try a different set of constraints and focus on explaining that part of the design.` : "After your first scored interview, this suggests a problem based on your weakest stage."}</p>
        <dl className="my-6 grid grid-cols-[minmax(0,1fr)_auto_auto] border border-border">{[{ label: "Problem", value: choice.title }, { label: "Difficulty", value: choice.difficulty }, { label: "Level", value: choice.level }].map((cell, index) => <div key={cell.label} className={`min-w-0 px-3 py-2.5 ${index ? "border-l border-border" : ""}`}><dt className="sheet-label !mb-1">{cell.label}</dt><dd className="truncate text-sm font-medium">{cell.value}</dd></div>)}</dl>
        {error && <p role="alert" className="mb-4 text-sm text-danger">We couldn’t start this session. Please try again.</p>}
        <Button fullWidth loading={loading} onClick={() => void practice()}>{loading ? "Starting interview…" : "Practice this problem"}<ArrowRight size={15} aria-hidden="true" /></Button>
        <Button fullWidth variant="ghost" className="mt-2" disabled={loading} onClick={() => navigate("/problems")}>Choose a problem or level</Button>
    </Card>;
}
