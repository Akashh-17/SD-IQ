import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import { ThemeProvider } from "./ThemeProvider";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { THEME_STORAGE_KEY } from "./theme";

beforeEach(() => {
    document.documentElement.dataset.theme = "light";
    document.head.innerHTML = '<meta name="theme-color" content="#f1f3f4">';
    localStorage.clear();
});
afterEach(() => { cleanup(); delete document.documentElement.dataset.theme; });

it("starts from the theme index.html applied and toggles dark/light, remembering the choice", async () => {
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    const toggle = screen.getByRole("button", { name: "Switch to dark mode" });
    expect(toggle.getAttribute("aria-pressed")).toBe("true");

    await act(async () => { fireEvent.click(toggle); });
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute("content")).toBe("#15181c");

    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" })); });
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute("content")).toBe("#f1f3f4");
});

it("respects a dark theme already applied before React loaded", () => {
    document.documentElement.dataset.theme = "dark";
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    expect(screen.getByRole("button", { name: "Switch to light mode" }).getAttribute("aria-pressed")).toBe("false");
});

it("treats a missing theme as light, the default", () => {
    delete document.documentElement.dataset.theme;
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    expect(screen.getByRole("button", { name: "Switch to dark mode" })).toBeTruthy();
});
