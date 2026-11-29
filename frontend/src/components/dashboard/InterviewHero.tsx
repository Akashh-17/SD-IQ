import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button, Card } from "../ui";
import { formatDate, type HistoryItem } from "../history/history.model";

// The one thing to do next: resume the open interview, or start one
export default function InterviewHero({ history }: { history: HistoryItem[] }) {
    const navigate = useNavigate();
    const active = history.find(item => item.status === "active");
    return <Card className="overflow-hidden border-l-2 !border-l-accent p-6 sm:p-8">
        <p className="sheet-label">{active ? "Open interview" : "Next interview"}</p>
        <h2 className="max-w-2xl text-h3">{active ? active.title : "Start an interview"}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{active ? `${active.level} · started ${formatDate(active.date)}. Your conversation and whiteboard are saved where you left them.` : "Pick a problem and a level. You answer by text or voice, draw on the whiteboard, and get a scored report at the end."}</p>
        <div className="mt-6 flex flex-wrap gap-3"><Button onClick={() => navigate(active ? `/interview/${encodeURIComponent(active.interviewId)}` : "/problems")}>{active ? "Continue interview" : "Choose a problem"}<ArrowRight size={16} aria-hidden="true" /></Button>{active && <Button variant="secondary" onClick={() => navigate("/problems")}>Start a new one</Button>}</div>
    </Card>;
}
