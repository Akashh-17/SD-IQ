import { Database, Laptop, Server } from "lucide-react";
import { Card } from "../ui";
import { Reveal } from "../../motion";

// The side panel on sign-in and sign-up: a small, true picture of the
// interview room (whiteboard on the drafting grid, an interviewer
// follow-up) and the facts of a session. No slogans.
export default function AuthProductVisual() {
    return <aside className="auth-product" aria-label="SystemIQ practice preview">
        <div className="w-full max-w-lg">
            <p className="sheet-label">Inside SystemIQ</p>
            <h2 className="text-[clamp(1.9rem,3vw,2.8rem)] font-semibold leading-[1.1]">A system design interview,<br /><span className="text-accent">run end to end.</span></h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">You answer, you draw, the interviewer follows up. Every stage is scored and saved to your history.</p>
            <Card className="auth-preview-canvas mt-10">
                <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5"><span className="font-mono text-[10px] text-muted">Design TinyURL · whiteboard</span><span className="font-mono text-[10px] text-muted">Sheet 02 / 07</span></div>
                <div className="auth-preview-diagram" role="img" aria-label="A client connects to an API, which stores data in a database.">
                    <div className="auth-preview-connections" aria-hidden="true"><Reveal delay={0.5} className="auth-preview-line" /><Reveal delay={1.1} className="auth-preview-line" /></div>
                    <div className="auth-preview-nodes" aria-hidden="true">
                        {[{ label: "Client", icon: Laptop }, { label: "API", icon: Server }, { label: "Database", icon: Database }].map(({ label, icon: Icon }, index) => <Reveal key={label} delay={index * 0.55}>
                            <Card className="auth-preview-node"><Icon size={23} aria-hidden="true" className="text-accent" /><span className="font-mono text-[10px]">{label}</span></Card>
                        </Reveal>)}
                    </div>
                </div>
                <div className="border-t border-border p-5"><div className="room-message room-message-ai"><p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">Interviewer</p><p className="text-sm leading-relaxed">What happens to redirects when the database is slow?</p></div></div>
            </Card>
            <dl className="landing-facts">{[{ label: "Stages", value: "7" }, { label: "Answer by", value: "Text or voice" }, { label: "At the end", value: "A scored report" }].map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
        </div>
    </aside>;
}
