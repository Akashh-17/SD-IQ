import { useEffect, useRef, useState } from "react";
import { exportToSvg } from "@excalidraw/excalidraw";
import type { NonDeletedExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import { iconFileMap } from "../excalidraw/icons";
import { initialElements, setExcalidrawAssetPath } from "../excalidraw/scene";
import type { DiagramSnapshot } from "./report.model";
import { useTheme } from "../../theme/context";
import "./report-fonts.css";

setExcalidrawAssetPath();

// The final whiteboard as a static SVG (read only, prints cleanly).
// Old reports without a saved drawing are rebuilt from their components.
// Fonts are not embedded in the SVG (skipInliningFonts): embedding loads
// Excalidraw's 1.8 MB font-subsetting worker. The inline SVG uses the
// self-hosted Excalifont declared in report-fonts.css instead.
export default function ReportCanvas({ nodes, edges, scene }: Pick<DiagramSnapshot, "nodes" | "edges" | "scene">) {
    const { theme } = useTheme();
    const host = useRef<HTMLDivElement>(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        let active = true;
        const legacy = { nodes: nodes.map(node => ({ id: node.id, type: node.data.kind, position: node.position, data: { label: node.data.label } })), edges };
        const elements = initialElements(scene, legacy).filter(element => !element.isDeleted) as NonDeletedExcalidrawElement[];
        // No background: the drawing sits on the same drafting grid as the room.
        // Icons are built in a microtask, outside this effect: React can't
        // render them synchronously while it is still running effects.
        Promise.resolve().then(() => exportToSvg({ elements, files: iconFileMap(), appState: { exportBackground: false, exportWithDarkMode: theme === "dark", viewBackgroundColor: "#ffffff" }, exportPadding: 24, skipInliningFonts: true }))
            .then(async (svg: SVGSVGElement) => {
                // Print waits for data-ready, so make sure the font is in first.
                await document.fonts?.load("16px Excalifont").catch(() => undefined);
                if (!active || !host.current) return;
                svg.removeAttribute("width"); svg.removeAttribute("height");
                svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
                svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Final whiteboard");
                svg.classList.add("report-whiteboard-svg");
                host.current.replaceChildren(svg);
                host.current.dataset.ready = "true";
            })
            .catch(() => { if (active) setFailed(true); });
        return () => { active = false; };
    }, [nodes, edges, scene, theme]);
    return <div className="report-grid h-[340px] overflow-auto p-3 sm:h-[460px]" aria-label="Final whiteboard, read only">
        {failed ? <p role="alert" className="p-5 text-xs text-muted">The whiteboard couldn’t be drawn. The component list below is still available.</p> : <div ref={host} data-report-whiteboard className="flex h-full w-full items-center justify-center" />}
    </div>;
}
