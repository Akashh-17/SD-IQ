import { ArrowRight, ChartNoAxesCombined } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/layout/DashboardLayout";
import { Button, EmptyState } from "../components/ui";
import { Reveal } from "../motion";
import { HistoryError, HistoryLoading } from "../components/history/HistoryFeedback";
import { useHistory } from "../components/history/useHistory";
import { ScoreTrend, StageAverages } from "../components/progress/ProgressCharts";
import ActivityCalendar from "../components/progress/ActivityCalendar";
import ImprovementCallout from "../components/progress/ImprovementCallout";
import PageHeader from "../components/layout/PageHeader";

export default function ProgressPage() {
    const { items, phase, retry } = useHistory();
    const navigate = useNavigate();
    return <DashboardLayout><div className="space-y-8"><PageHeader label="Progress" title="How your scores are moving">Overall scores over time, your average per stage, and the days you practised.</PageHeader>
        {phase === "loading" ? <HistoryLoading /> : phase === "error" ? <HistoryError retry={retry} /> : !items.length ? <EmptyState title="No completed interviews yet" description="Complete your first interview to set a baseline. Scores, stage averages and practice days appear here." icon={ChartNoAxesCombined} action={<Button onClick={() => navigate("/problems")}>Pick your first problem<ArrowRight size={15} aria-hidden="true" /></Button>} /> : <>
            <Reveal><ImprovementCallout history={items} /></Reveal>
            <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"><ScoreTrend history={items} /><StageAverages history={items} /></div>
            <ActivityCalendar history={items} />
        </>}
    </div></DashboardLayout>;
}
