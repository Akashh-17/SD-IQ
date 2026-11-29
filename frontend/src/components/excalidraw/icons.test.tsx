import { useEffect } from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => { cleanup(); vi.resetModules(); });

it("never caches blank icons when first asked from inside a React effect", async () => {
    const { iconFiles } = await import("./icons");
    let insideEffect: ReturnType<typeof iconFiles> = [];
    function Probe() { useEffect(() => { insideEffect = iconFiles(); }, []); return null; }
    render(<Probe />);
    expect(insideEffect.length).toBeGreaterThan(0);
    // Whatever happened inside the effect, a later call outside React has real icons
    await Promise.resolve();
    const later = iconFiles();
    for (const file of later) expect(atob(file.dataURL.split(",")[1])).toContain("<svg");
});

it("renders every icon when called outside React's work", async () => {
    const { iconFiles } = await import("./icons");
    for (const file of iconFiles()) expect(file.dataURL.length).toBeGreaterThan(100);
});
