import { memo } from "react";
import clsx from "clsx";
import { Reveal } from "../../motion";
import InlineMarkdown from "./InlineMarkdown";

export interface ChatMessage { id?: string; role: "user" | "ai"; text: string; error?: boolean; }
// One entry in the interview transcript: a small speaker label over the text,
// marked by a thin rule on the left (blueprint ink for the interviewer, a
// hairline for you). No bubbles: it reads like the record of an interview.
function MessageBubble({ message, streaming }: { message: ChatMessage; streaming: boolean }) {
    const ai = message.role === "ai";
    if (!message.text && !streaming) return null;
    return <Reveal><article aria-label={ai ? "Interviewer message" : "Your answer"} className={clsx("room-message", ai ? "room-message-ai" : "room-message-you", message.error && "room-message-error")}>
        <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">{ai ? "Interviewer" : "You"}{streaming && <span> · live</span>}</p>
        <p role={message.error ? "alert" : undefined} className={clsx("whitespace-pre-wrap text-[13.5px] leading-[1.75] [overflow-wrap:anywhere]", message.error ? "text-danger" : "text-text")}>{ai && !message.error ? <InlineMarkdown text={message.text} /> : message.text}{streaming && <span className="room-stream-cursor" aria-hidden="true" />}</p>
    </article></Reveal>;
}
export default memo(MessageBubble);
