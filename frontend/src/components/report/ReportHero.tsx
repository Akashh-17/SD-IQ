import { Card } from "../ui";
import { Reveal } from "../../motion";
import ScaleBar from "./ScaleBar";
import { formatDate, formatDuration, levelLabel, type ReportView } from "./report.model";
import { DEFAULT_STAGES } from "../chat/room.context";

// The cover sheet of the drawing set: title, overall score on a scale bar,
// and a ruled title block with the interview's facts.
export default function ReportHero({ report }: { report: ReportView }) {
    const evaluated = report.stages.filter(stage => stage.score !== null).length;
    const cells = [
        { label: "Level", value: report.level || "Not recorded" },
        { label: "Assessed as", value: report.candidateLevel ? levelLabel(report.candidateLevel) : "Not assessed" },
        { label: "Completed", value: formatDate(report.date) },
        { label: "Duration", value: formatDuration(report.durationMs) },
        { label: "Sheets scored", value: `${evaluated} of ${Math.max(DEFAULT_STAGES.length, report.stages.length)}` }
    ];
    return <Reveal className="report-reveal"><Card className="report-hero overflow-hidden">
        <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end">
            <div className="min-w-0">
                <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Interview report{report.difficulty ? ` · ${report.difficulty} problem` : ""}</p>
                <h1 className="max-w-3xl break-words text-h1">{report.title}</h1>
            </div>
            <div className="min-w-0">
                <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">Overall score</p>
                <ScaleBar score={report.score} />
                {report.score === null && <p className="mt-3 text-xs leading-relaxed text-muted">No answers were scored, so this report has no overall score.</p>}
            </div>
        </div>
        <dl className="report-title-block">
            {cells.map(cell => <div key={cell.label}><dt>{cell.label}</dt><dd>{cell.value}</dd></div>)}
        </dl>
    </Card></Reveal>;
}
