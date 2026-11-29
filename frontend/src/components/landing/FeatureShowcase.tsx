import { Card } from "../ui";
import { Reveal, Stagger, StaggerItem } from "../../motion";
import ScoreBars from "./ScoreBars";
import SectionHeading from "./SectionHeading";
import Glyph from "./Glyph";

export default function FeatureShowcase({ embedded = false }: { embedded?: boolean }) {
    return <section id={embedded ? undefined : "what-you-get"} className="landing-container landing-section" aria-label="What you get">
        <Reveal><SectionHeading eyebrow="The report" title="What you get at the end">Every session ends in a report you can come back to. Scores are computed from the interviewer's marks, not invented by the model.</SectionHeading></Reveal>
        <Stagger className="grid gap-4 lg:grid-cols-3">
            <StaggerItem><Card className="landing-benefit-card"><div className="landing-benefit-visual"><ScoreBars compact /></div><h3 className="text-xl font-semibold">A score for each stage</h3><p className="mt-3 text-sm leading-relaxed text-muted">Averaged from the marks on each answer you gave in that stage, out of 10.</p><p className="mt-4 font-mono text-[9px] text-muted">Illustrative scores shown above</p></Card></StaggerItem>
            <StaggerItem><Card className="landing-benefit-card"><div className="landing-benefit-visual"><div className="mb-4 flex items-center gap-3 rounded-control border border-border bg-bg p-3"><Glyph name="draw" size={18} className="text-accent" /><span className="font-mono text-[10px] text-muted">Drawing review</span></div><p className="mb-4 flex gap-2 text-xs leading-relaxed"><Glyph name="check" size={14} className="shrink-0 text-success" />The cache belongs on the read path.</p><p className="flex gap-2 text-xs leading-relaxed text-muted"><Glyph name="plus" size={14} className="shrink-0 text-warning" />Next: explain the database fallback.</p></div><h3 className="text-xl font-semibold">A review of your whiteboard</h3><p className="mt-3 text-sm leading-relaxed text-muted">Your final diagram, with the issues and missing components the reviewer found.</p></Card></StaggerItem>
            <StaggerItem><Card className="landing-benefit-card"><div className="landing-benefit-visual">{["Requirements clarified", "Tradeoffs explained", "Next attempt planned"].map((label, index) => <div key={label} className="flex items-center gap-3 border-b border-border py-3 last:border-0"><span className="font-mono text-[10px] text-muted">0{index + 1}</span><span className="flex-1 text-xs">{label}</span><Glyph name={index === 2 ? "arrow" : "check"} size={14} className={index === 2 ? "text-muted" : "text-success"} /></div>)}</div><h3 className="text-xl font-semibold">Your history and trend</h3><p className="mt-3 text-sm leading-relaxed text-muted">Every past interview and report in one place, with your score over time and your average per stage.</p></Card></StaggerItem>
        </Stagger>
    </section>;
}
