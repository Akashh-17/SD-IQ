import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import ScaleBar from "./ScaleBar";
import StageBreakdown from "./StageBreakdown";
import { sheetIndex } from "./report.model";

// framer-motion reveals sections on scroll; jsdom has no IntersectionObserver
beforeEach(() => vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("lists all seven stages in order and marks the ones never reached", () => {
    const sheets = sheetIndex([{ name: "High Level Design", score: 6, feedback: "Good" }, { name: "Requirements", score: 8, feedback: "" }]);
    expect(sheets.map(sheet => sheet.name)).toEqual(["Requirements", "High Level Design", "Core Flow", "Data Model", "Reliability", "Scaling", "Tradeoffs"]);
    expect(sheets.map(sheet => sheet.reached)).toEqual([true, true, false, false, false, false, false]);
    // Stage names from older reports are kept, after the standard seven
    expect(sheetIndex([{ name: "Wrap-up", score: 5, feedback: "" }]).at(-1)).toMatchObject({ name: "Wrap-up", reached: true });
});

it("shows unreached sheets as not reached, without a score bar or feedback button", () => {
    render(<StageBreakdown stages={[{ name: "Requirements", score: 7.4, feedback: "Estimate peaks." }]} />);
    expect(screen.getByRole("button", { name: /Requirements/ })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Requirements score" })).toHaveAttribute("aria-valuenow", "7.4");
    expect(screen.getAllByText("Not reached")).toHaveLength(6);
    expect(screen.queryByRole("button", { name: /Scaling/ })).not.toBeInTheDocument();
});

it("draws the score on a 0–10 scale bar, or says when there is none", () => {
    const { rerender } = render(<ScaleBar score={7} />);
    expect(screen.getByRole("meter", { name: "Overall score: 7 out of 10" })).toHaveAttribute("aria-valuenow", "7");
    expect(screen.getByText("7.0")).toBeInTheDocument();
    rerender(<ScaleBar score={null} />);
    expect(screen.queryByRole("meter")).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Overall score not recorded" })).toBeInTheDocument();
});

it("renders the interviewer's markdown in the transcript and searches its plain text", async () => {
    const { default: ReportTranscript } = await import("./ReportTranscript");
    const { fireEvent } = await import("@testing-library/react");
    render(<ReportTranscript messages={[{ role: "assistant", content: "We'll be designing **Design TinyURL**." }, { role: "user", content: "Sure." }]} />);
    fireEvent.click(screen.getByRole("button", { name: /Your conversation/ }));
    expect(screen.getByText("Design TinyURL", { selector: "strong" })).toBeInTheDocument();
    expect(screen.queryByText(/\*\*/)).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Search transcript" }), { target: { value: "designing design" } });
    expect(screen.getByText("1 of 2 messages")).toBeInTheDocument();
    expect(screen.getByText("designing Design", { selector: "mark" })).toBeInTheDocument();
});
