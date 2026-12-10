import { afterEach, beforeEach, it, expect, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Topbar from "./InterviewTopbar";
import { endInterview } from "../services/endInterview.service";
import { RoomContext, type RoomState } from "./chat/room.context";
vi.mock("../services/endInterview.service", () => ({ endInterview: vi.fn() }));
vi.mock("../services/interviewState.service", () => ({ getInterviewState: async () => ({
    interview: { title: "Design TinyURL", stage: "Core Flow", difficulty: "SDE2", startedAt: Date.now() - 62000 },
    progress: { stages: ["Requirements", "High Level Design", "Core Flow", "Data Model", "Reliability", "Scaling", "Tradeoffs"], stage: "Core Flow", completed: false,
        criteria: [{ name: "Code strategy", required: true, done: true }, { name: "Redirect semantics", required: false, done: false }] }
}) }));
beforeEach(() => {
    vi.mocked(endInterview).mockReset().mockResolvedValue({ status: "generating" });
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
    HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });
function mount(room: RoomState | null = null) {
    render(<RoomContext.Provider value={room}><MemoryRouter initialEntries={["/interview/id"]}><Routes><Route path="/interview/:interviewId" element={<Topbar />} /><Route path="/report/:interviewId" element={<div>Report waiting page</div>} /></Routes></MemoryRouter></RoomContext.Provider>);
}
function roomWithFlush(flushGraph: RoomState["flushGraph"]): RoomState {
    return {
        snapshot: null, ingest: vi.fn(), loadInitial: async () => ({ interview: {} }),
        refresh: async () => null, publishReply: vi.fn(), references: [],
        saveStatus: "saved", setSaveStatus: vi.fn(), registerFlush: () => () => {}, flushGraph,
        collapsed: false, toggleChat: vi.fn(), fullscreen: false, toggleFullscreen: vi.fn(),
        showHelp: vi.fn(), compact: false
    };
}
function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>(accept => { resolve = accept; });
    return { promise, resolve };
}
async function confirmEnd() {
    fireEvent.click(screen.getByRole("button", { name: "End interview" }));
    await act(async () => {
        fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "End interview" }));
    });
}
it("navigates to the report as soon as end is accepted, without waiting for generation", async () => {
    const accepted = deferred<Awaited<ReturnType<typeof endInterview>>>();
    vi.mocked(endInterview).mockReturnValueOnce(accepted.promise);
    mount();
    await confirmEnd();
    expect(endInterview).toHaveBeenCalledWith("id");
    expect(screen.queryByText("Report waiting page")).not.toBeInTheDocument();
    const confirm = within(screen.getByRole("dialog")).getByRole("button", { name: "End interview" });
    expect(confirm).toBeDisabled();
    fireEvent.click(confirm);
    expect(endInterview).toHaveBeenCalledTimes(1);

    // Settle the acceptance explicitly instead of racing findBy's timeout
    // against async navigation on a busy full-suite run.
    await act(async () => { accepted.resolve({ status: "generating" }); });
    expect(screen.getByText("Report waiting page")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
it("waits for the latest diagram save before ending the interview", async () => {
    const saved = deferred<void>();
    const flushGraph = vi.fn(() => saved.promise);
    mount(roomWithFlush(flushGraph));
    await confirmEnd();
    expect(flushGraph).toHaveBeenCalledTimes(1);
    expect(endInterview).not.toHaveBeenCalled();
    expect(within(screen.getByRole("dialog")).getByRole("button", { name: "End interview" })).toBeDisabled();

    await act(async () => { saved.resolve(); });
    expect(endInterview).toHaveBeenCalledWith("id");
    expect(screen.getByText("Report waiting page")).toBeInTheDocument();
});
it("keeps the interview open when saving the diagram fails and retries the save before ending", async () => {
    const flushGraph = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
    mount(roomWithFlush(flushGraph));
    await confirmEnd();
    expect(screen.getByRole("alert")).toHaveTextContent("Please try again");
    expect(endInterview).not.toHaveBeenCalled();
    expect(screen.queryByText("Report waiting page")).not.toBeInTheDocument();

    await act(async () => {
        fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "End interview" }));
    });
    expect(flushGraph).toHaveBeenCalledTimes(2);
    expect(endInterview).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Report waiting page")).toBeInTheDocument();
});
it("shows the title block: problem, level, sheet 3 of 7, the checklist and elapsed time", async () => {
    mount(); await screen.findByText("Design TinyURL");
    expect(screen.getByText("SDE2")).toBeInTheDocument();
    const stages = within(screen.getByRole("list", { name: "Interview stages" })).getAllByRole("listitem");
    expect(stages).toHaveLength(7);
    expect(stages[2]).toHaveAttribute("aria-current", "step");
    expect(stages[0]).toHaveTextContent("Requirements: done");
    expect(stages[3]).toHaveTextContent("Data Model: not started");
    expect(screen.getByText("Core Flow", { selector: "span" })).toBeInTheDocument();
    const checklist = screen.getByRole("list", { name: "Core Flow checklist" });
    expect(within(checklist).getByText("Code strategy").closest("li")).toHaveAttribute("data-done", "true");
    expect(within(checklist).getByText("Redirect semantics").closest("li")).toHaveTextContent(/to cover, optional/);
    expect(screen.getByText("1/2")).toBeInTheDocument();
    expect(screen.getByRole("timer")).toHaveTextContent(/01:0[12]/);
    fireEvent.click(screen.getByRole("button", { name: "End interview" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep practicing" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(endInterview).not.toHaveBeenCalled();
});
it("keeps the interview open on failure and lets the user retry", async () => {
    vi.mocked(endInterview).mockRejectedValueOnce(new Error("offline"));
    mount(); await confirmEnd();
    expect(screen.getByRole("alert")).toHaveTextContent("Please try again");
    await act(async () => {
        fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "End interview" }));
    });
    expect(screen.getByText("Report waiting page")).toBeInTheDocument();
    expect(endInterview).toHaveBeenCalledTimes(2);
});
