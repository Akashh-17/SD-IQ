import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card } from "../ui";
import { Reveal } from "../../motion";
import { useReducedMotion } from "../../motion/useReducedMotion";
import Glyph, { type GlyphName } from "./Glyph";
import SectionHeading from "./SectionHeading";

const problems: { id: string; name: string; question: string; difficulty: string; icon: GlyphName }[] = [
    { id: "url_shortener", name: "URL shortener", question: "Short codes, redirects and expiry.", difficulty: "Easy", icon: "diagonal" },
    { id: "chat_app", name: "Chat application", question: "Delivery, ordering and offline sync.", difficulty: "Medium", icon: "chat" },
    { id: "rate_limiter", name: "Rate limiter", question: "Quotas shared across many servers.", difficulty: "Medium", icon: "balance" },
    { id: "notification_system", name: "Notifications", question: "Fan-out, retries and user preferences.", difficulty: "Medium", icon: "queue" },
    { id: "google_drive", name: "File storage", question: "Uploads, sync and versioned metadata.", difficulty: "Medium", icon: "database" },
    { id: "instagram", name: "Photo sharing", question: "Media storage, feeds and delivery.", difficulty: "Medium", icon: "layers" },
    { id: "news_feed", name: "News feed", question: "Fan-out on write versus on read.", difficulty: "Hard", icon: "chart" },
    { id: "uber", name: "Ride matching", question: "Location updates and real-time matching.", difficulty: "Hard", icon: "client" }
];

export default function PopularProblems() {
    const navigate = useNavigate();
    const reduced = useReducedMotion();
    const strip = useRef<HTMLUListElement>(null);
    return <section id="problems" className="landing-container landing-section" aria-label="Practice problems">
        <Reveal><SectionHeading eyebrow="Problems" title="Built-in problems">Each comes with a brief, seven stages and a scoring guide. Signed in, you can also bring any topic.</SectionHeading></Reveal>
        <div className="mb-5 flex items-center justify-between gap-3"><span className="font-mono text-[10px] text-muted">Scroll for more</span><div className="flex gap-2"><Button variant="secondary" size="icon" aria-label="Previous problems" onClick={() => strip.current?.scrollBy({ left: -300, behavior: reduced ? "instant" : "smooth" })}><Glyph name="arrow" className="rotate-180" size={15} /></Button><Button variant="secondary" size="icon" aria-label="More problems" onClick={() => strip.current?.scrollBy({ left: 300, behavior: reduced ? "instant" : "smooth" })}><Glyph name="arrow" size={15} /></Button></div></div>
        <ul ref={strip} aria-label="Available problem examples" className="landing-problem-strip">{problems.map(problem => <li key={problem.id}>
            <Card className="h-full"><Button variant="ghost" className="landing-problem-button" onClick={() => navigate("/login")}><span className="sr-only">Practice </span><span className="sheet-label">{problem.difficulty}</span><span className="font-display text-lg font-semibold text-text [font-stretch:112%]">{problem.name}</span><span className="mb-5 mt-2 min-h-10 text-xs leading-relaxed text-muted">{problem.question}</span><span className="flex w-full items-center justify-between text-xs text-accent">Practice this<Glyph name="diagonal" size={16} /></span></Button></Card>
        </li>)}</ul>
    </section>;
}
