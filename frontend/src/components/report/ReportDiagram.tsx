import { lazy, Suspense, useMemo } from "react";
import { GitBranch } from "lucide-react";
import { Card, EmptyState, Skeleton } from "../ui";
import { Reveal } from "../../motion";
import type { DiagramSnapshot } from "./report.model";
import { loadReportCanvas } from "./reportCanvas.loader";
const ReportCanvas = lazy(loadReportCanvas);

export default function ReportDiagram({ graph }: { graph: DiagramSnapshot | null }) {
    const data = useMemo(() => ({ nodes: graph?.nodes ?? [], edges: graph?.edges ?? [], scene: graph?.scene ?? null }), [graph]);
    // A drawing can hold sketches and notes even with no recognised components
    const drawn = data.nodes.length > 0 || Boolean(data.scene?.elements.length);
    const analysis = graph?.analysis;
    return <Reveal className="report-reveal"><Card className="overflow-hidden"><div className="report-sheet-head"><div><p className="report-sheet-label">Main drawing</p><h2 className="text-h3">The system you designed</h2></div><p className="max-w-xs text-xs leading-relaxed text-muted">Your final whiteboard, exactly as you left it. Read only.</p></div>
        <div className="report-diagram-layout grid lg:grid-cols-[minmax(0,1.6fr)_minmax(240px,1fr)]"><div className="report-diagram min-w-0 border-b border-border lg:border-b-0 lg:border-r">
            {drawn ? <><Suspense fallback={<div role="status" aria-label="Loading final whiteboard" className="h-[340px] space-y-5 p-8 sm:h-[420px]"><Skeleton className="h-20 w-36" /><Skeleton className="ml-24 h-20 w-36" /><span className="sr-only">Loading your saved whiteboard…</span></div>}><ReportCanvas nodes={data.nodes} edges={data.edges} scene={data.scene} /></Suspense><p className="report-no-print border-t border-border px-5 py-3 font-mono text-[10px] text-muted">{data.nodes.length} components · {data.edges.length} connections</p><div className="sr-only"><h3>Saved diagram components</h3><ul>{data.nodes.map(node => <li key={node.id}>{String(node.data.label)}</li>)}</ul><h3>Saved diagram connections</h3><ul>{data.edges.map(edge => <li key={edge.id}>{String(data.nodes.find(node => node.id === edge.source)?.data.label)} to {String(data.nodes.find(node => node.id === edge.target)?.data.label)}{edge.data.label ? ": " + edge.data.label : ""}</li>)}</ul></div></>
                : <div className="flex min-h-72 items-center justify-center p-6"><EmptyState icon={GitBranch} title={graph ? "No components on this whiteboard" : "No diagram snapshot available"} description={graph ? "The saved whiteboard was empty when this interview ended." : "This report does not include a saved whiteboard."} /></div>}
        </div><aside className="min-w-0 space-y-6 p-6" aria-label="Diagram analysis"><div><p className="report-sheet-label">Drawing review</p><h3 className="text-base font-semibold">What the reviewer saw</h3></div>{analysis ? <>{analysis.summary && <p className="whitespace-pre-wrap text-xs leading-relaxed text-muted">{analysis.summary}</p>}{[{ title: "Issues to revisit", items: analysis.issues, empty: "No issues listed in the saved analysis." }, { title: "Missing components", items: analysis.missingComponents, empty: "No missing components listed in the saved analysis." }].map(group => <section key={group.title}><h4 className="mb-3 flex items-center justify-between gap-2 text-xs font-medium">{group.title}<span className="font-mono text-muted">{group.items.length}</span></h4>{group.items.length ? <ul className="space-y-3">{group.items.map((item, index) => <li key={index} className="flex gap-2.5 text-xs leading-relaxed text-text"><span aria-hidden="true" className="mt-[0.45rem] h-[6px] w-[6px] shrink-0 rounded-[1px] bg-danger" /><span className="break-words">{item}</span></li>)}</ul> : <p className="text-xs leading-relaxed text-muted">{group.empty}</p>}</section>)}</> : <p className="text-xs leading-relaxed text-muted">No diagram analysis was recorded for this report.</p>}</aside></div>
    </Card></Reveal>;
}
