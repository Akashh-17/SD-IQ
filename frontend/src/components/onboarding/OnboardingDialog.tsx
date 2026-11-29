import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge, Button, Card, Dialog, Stepper } from "../ui";
import { Reveal } from "../../motion";

const cards = [
    { id: "stages", label: "Stages", title: "Seven stages, in order", text: "Seven stages guide the conversation, from requirements and architecture to reliability, scaling and tradeoffs. Ask questions and explain your assumptions as you go." },
    { id: "whiteboard", label: "Whiteboard", title: "Draw as you explain", text: "Connect components on the whiteboard while you talk. Your architecture becomes context for the interviewer's questions and your diagram feedback." },
    { id: "scoring", label: "Scoring", title: "A scored report at the end", text: "Your report brings together stage scores, strengths, gaps and diagram feedback. Use it to decide what to practice in your next session." }
];

export default function OnboardingDialog({ onDismiss, onStart }: { onDismiss: () => void; onStart: () => void }) {
    const [step, setStep] = useState(0);
    const heading = useRef<HTMLHeadingElement>(null);
    const card = cards[step];
    useEffect(() => { heading.current?.focus(); }, [step]);
    return <Dialog open onClose={onDismiss} title="A quick start to SystemIQ" description="Three things to know before your first interview."
        footer={<div className="flex w-full flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={onDismiss}>Skip for now</Button>
            <div className="flex max-w-full items-center gap-2">{step > 0 && <Button variant="secondary" size="icon" aria-label="Previous onboarding step" onClick={() => setStep(current => current - 1)}><ArrowLeft size={16} aria-hidden="true" /></Button>}
                <Button className="min-w-0 !px-4 !text-xs" onClick={step === cards.length - 1 ? onStart : () => setStep(current => current + 1)}>{step === cards.length - 1 ? "Pick your first problem" : "Next"}<ArrowRight size={16} aria-hidden="true" /></Button>
            </div>
        </div>}>
        <Stepper steps={cards.map(({ id, label }) => ({ id, label }))} activeStep={step} onStepChange={setStep} label="Getting started" />
        <div className="mt-5" aria-live="polite" aria-atomic="true"><Badge mono>{step + 1} of 3</Badge></div>
        <Reveal key={card.id} className="mt-4">
            <Card className="flex min-h-[220px] flex-col items-start border-l-2 !border-l-accent p-6">
                <p className="sheet-label">{card.label}</p>
                <h3 ref={heading} tabIndex={-1} className="rounded-sm text-h3 outline-none">{card.title}</h3>
                <p className="mb-5 mt-3 text-sm leading-relaxed text-muted">{card.text}</p>
            </Card>
        </Reveal>
    </Dialog>;
}
