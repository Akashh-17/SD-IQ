import { afterEach, beforeEach, it, expect, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Topbar from "./InterviewTopbar";
import { endInterview } from "../services/endInterview.service";
vi.mock("../services/endInterview.service", () => ({ endInterview: vi.fn() }));
vi.mock("../services/interviewState.service", () => ({ getInterviewState: async () => ({
    interview: { title: "Design TinyURL", stage: "Core Flow", difficulty: "SDE2", startedAt: Date.now() - 62000 },
    progress: { stages: ["Requirements", "High Level Design", "Core Flow", "Data Model", "Reliability", "Scaling", "Tradeoffs"], stage: "Core Flow", completed: false,
        criteria: [{ name: "Code strategy", required: true, done: true }, { name: "Redirect semantics", required: false, done: false }] }
}) }));
beforeEach(() => {
    vi.mocked(endInterview).mockResolvedValue({ status: "generating" });
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
    HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });
function mount() {
    render(<MemoryRouter initialEntries={["/interview/id"]}><Routes><Route path="/interview/:interviewId" element={<Topbar />} /><Route path="/report/:interviewId" element={<div>Report waiting page</div>} /></Routes></MemoryRouter>);
}
function confirmEnd() {
    fireEvent.click(screen.getByRole("button", { name: "End interview" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "End interview" }));
}
it("navigates to the report as soon as end is accepted, without waiting for generation", async () => {
    mount(); confirmEnd();
    expect(await screen.findByText("Report waiting page")).toBeInTheDocument();
    expect(endInterview).toHaveBeenCalledTimes(1);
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
    mount(); confirmEnd();
    expect(await screen.findByRole("alert")).toHaveTextContent("Please try again");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "End interview" }));
    expect(await screen.findByText("Report waiting page")).toBeInTheDocument();
    expect(endInterview).toHaveBeenCalledTimes(2);
});
