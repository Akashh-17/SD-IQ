import { createContext, useContext } from "react";
import type { GraphEdge, GraphNode, StoredScene } from "../excalidraw/types";

export type SaveStatus = "loading" | "saved" | "saving" | "error";
export interface StageCriterion { name: string; required: boolean; done: boolean }
// From the backend's agent state: every stage of this interview, the current
// one, and the current stage's checklist (names and done flags only).
export interface StageProgress { stages: string[]; stage?: string; completed: boolean; criteria: StageCriterion[] }
export interface RoomSnapshot {
    // completed: set locally the moment the interviewer wraps up
    interview: { title?: string; stage?: string; startedAt?: number; difficulty?: string; completed?: boolean };
    progress?: StageProgress;
    transcript?: { role: string; content: string }[];
    // graph: what the AI reads (converted from the drawing); scene: the full
    // Excalidraw drawing. Older interviews have a graph but no scene.
    graph?: { nodes?: GraphNode[]; edges?: GraphEdge[]; analysis?: { components?: { name: string }[] } | null };
    scene?: StoredScene | null;
}
export interface RoomState {
    snapshot: RoomSnapshot | null;
    ingest: (state: RoomSnapshot) => void;
    loadInitial: () => Promise<RoomSnapshot>;
    refresh: () => Promise<RoomSnapshot | null>;
    publishReply: (text: string, completed?: boolean) => void;
    references: string[];
    saveStatus: SaveStatus;
    setSaveStatus: (status: SaveStatus) => void;
    registerFlush: (flush: () => Promise<void>) => () => void;
    flushGraph: () => Promise<void>;
    collapsed: boolean;
    toggleChat: () => void;
    fullscreen: boolean;
    toggleFullscreen: () => void;
    showHelp: () => void;
    compact: boolean;
}
export const RoomContext = createContext<RoomState | null>(null);
export const useRoom = () => useContext(RoomContext);

// Per-room cache only: share the first read across shell/chat/canvas, retry
// failures, and leave the separate live refresh path uncached.
export function sharedInitial<T>(fetchState: () => Promise<T>) {
    let pending: Promise<T> | null = null;
    return () => pending ??= fetchState().catch(error => { pending = null; throw error; });
}

// Every built-in and generated problem uses these seven stages, in order.
// Used until the live progress arrives (and for older sessions without it).
export const DEFAULT_STAGES = ["Requirements", "High Level Design", "Core Flow", "Data Model", "Reliability", "Scaling", "Tradeoffs"];

export type SheetState = "done" | "current" | "ended" | "upcoming";
export interface Sheets {
    stages: { name: string; state: SheetState }[];
    // 0-based index of the current stage, -1 while unknown
    index: number;
    completed: boolean;
    criteria: StageCriterion[];
}
// The title block's "sheet n of 7": which stages are done, current or still
// ahead. After a wrap-up the stage the candidate stopped at is "ended", and
// stages they never reached stay "upcoming" instead of being checked off.
export function sheets(snapshot: RoomSnapshot | null | undefined): Sheets {
    const progress = snapshot?.progress;
    const names = progress?.stages?.length ? progress.stages : DEFAULT_STAGES;
    const stage = progress?.stage ?? snapshot?.interview?.stage;
    const index = stage ? names.indexOf(stage) : -1;
    const completed = Boolean(snapshot?.interview?.completed || progress?.completed);
    return {
        stages: names.map((name, position) => ({
            name,
            state: index < 0 ? "upcoming" : position < index ? "done" : position === index ? (completed ? "ended" : "current") : "upcoming"
        })),
        index, completed,
        criteria: progress?.criteria ?? []
    };
}
export function editableTarget(target: EventTarget | null) {
    return target instanceof Element && Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}
export const labelKey = (label: string) => label.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export function diagramReferences(reply: string, graph?: RoomSnapshot["graph"]) {
    const text = labelKey(reply);
    const labels = new Set((graph?.nodes ?? []).map(node => labelKey(String(node.data?.label ?? ""))));
    return [...new Set((graph?.analysis?.components ?? []).map(component => labelKey(component.name)).filter(name => name && labels.has(name) && (` ${text} `).includes(` ${name} `)))];
}
