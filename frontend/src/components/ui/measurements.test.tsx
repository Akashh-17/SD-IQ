import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { Measurements } from "./Measurements";
import { AnimatedNumber } from "../../motion";

// CountUp starts when visible; jsdom has no IntersectionObserver
beforeEach(() => vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("shows each figure under its label in one strip, with a dash when there is none", () => {
    render(<Measurements items={[{ label: "Completed", value: 3, detail: "With a report" }, { label: "Average score", value: null }, { label: "Strongest stage", value: "Requirements" }]} />);
    const terms = screen.getAllByRole("term").map(term => term.textContent);
    expect(terms).toEqual(["Completed", "Average score", "Strongest stage"]);
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.getByText("Requirements")).toBeInTheDocument();
    expect(screen.getByText("With a report")).toBeInTheDocument();
});

it("never renders a negative zero", () => {
    render(<AnimatedNumber value={-0.01} decimals={1} />);
    expect(screen.getByText("0.0", { selector: ".sr-only" })).toBeInTheDocument();
});
