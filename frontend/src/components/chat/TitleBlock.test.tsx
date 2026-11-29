import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import TitleBlock from "./TitleBlock";
import type { RoomSnapshot } from "./room.context";

afterEach(cleanup);
const snapshot = (done: boolean, extra: Partial<RoomSnapshot["interview"]> = {}): RoomSnapshot => ({
    interview: { title: "Design TinyURL", stage: "Requirements", ...extra },
    progress: { stages: ["Requirements", "High Level Design"], stage: "Requirements", completed: false, criteria: [{ name: "Scale estimates", required: true, done }] }
});

it("announces a checklist item the moment it's covered, not on first load", () => {
    const { rerender } = render(<TitleBlock snapshot={snapshot(false)} onDeadline={() => {}} />);
    const status = screen.getAllByRole("status").find(element => element.getAttribute("aria-live") === "polite")!;
    expect(status).toHaveTextContent("");
    rerender(<TitleBlock snapshot={snapshot(true)} onDeadline={() => {}} />);
    expect(status).toHaveTextContent("Covered: Scale estimates");
});

it("marks where an early wrap-up ended and leaves later stages unchecked", () => {
    render(<TitleBlock snapshot={snapshot(false, { completed: true })} onDeadline={() => {}} />);
    const stages = within(screen.getByRole("list", { name: "Interview stages" })).getAllByRole("listitem");
    expect(stages[0]).toHaveTextContent("Requirements: ended here");
    expect(stages[1]).toHaveTextContent("High Level Design: not started");
    expect(screen.getByText("Requirements · ended")).toBeInTheDocument();
});
