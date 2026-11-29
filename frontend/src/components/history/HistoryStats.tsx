import { Measurements } from "../ui";
import { historyStats, type HistoryItem } from "./history.model";

export default function HistoryStats({ history }: { history: HistoryItem[] }) {
    const stats = historyStats(history);
    return <Measurements items={[
        { label: "Completed", value: stats.completed, detail: "Interviews with a report" },
        { label: "Problems", value: stats.problems, detail: "Different problems tried" },
        { label: "Average score", value: stats.average, decimals: 1, suffix: "/10", detail: stats.average === null ? "No scored interviews yet" : `Across ${stats.scored} scored` }
    ]} />;
}
