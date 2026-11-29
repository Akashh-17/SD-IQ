import { Card } from "../ui";
import { Reveal } from "../../motion";
// "General notes": the block of written notes on a drawing set.
export default function ReportSummary({ summary }: { summary: string }) {
    return <Reveal className="report-reveal" delay={0.06}><Card className="p-6 sm:p-8"><p className="report-sheet-label">General notes</p><h2 className="text-h3">Summary</h2><p className="mt-4 max-w-4xl whitespace-pre-wrap text-sm leading-[1.85] text-text">{summary || "No overall feedback was saved for this interview."}</p></Card></Reveal>;
}
