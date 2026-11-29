import { Measurements } from "../ui";
import { historyStats, type HistoryItem } from "../history/history.model";

export default function DashboardStats({ history }: { history: HistoryItem[] }) {
    const stats = historyStats(history);
    return <Measurements items={[
        { label: "Completed", value: stats.completed, detail: "Interviews with a report" },
        { label: "Average score", value: stats.average, decimals: 1, suffix: "/10", detail: stats.scored ? `Across ${stats.scored} scored interview${stats.scored === 1 ? "" : "s"}` : "Your first report sets it" },
        { label: "Strongest stage", value: stats.bestStage?.stage ?? null, detail: stats.bestStage ? `${stats.bestStage.score.toFixed(1)}/10 average` : "Needs a scored stage" },
        { label: "Streak", value: stats.streak, suffix: stats.streak === 1 ? " day" : " days", detail: "Days in a row with a completion" }
    ]} />;
}
