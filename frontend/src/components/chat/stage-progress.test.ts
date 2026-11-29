import { describe, expect, it } from "vitest";
import { DEFAULT_STAGES, sheets } from "./room.context";

const states = (snapshot: Parameters<typeof sheets>[0]) => sheets(snapshot).stages.map(stage => stage.state);

describe("sheets", () => {
    it("marks earlier stages done and the current one current, out of all seven", () => {
        expect(states({ interview: { stage: "Data Model" } })).toEqual(["done", "done", "done", "current", "upcoming", "upcoming", "upcoming"]);
        expect(sheets({ interview: { stage: "Data Model" } }).index).toBe(3);
        expect(states({ interview: { stage: "Requirements" } })[0]).toBe("current");
    });

    it("prefers the live stage list and checklist from the backend", () => {
        const result = sheets({ interview: { stage: "Requirements" }, progress: { stages: ["A", "B"], stage: "B", completed: false, criteria: [{ name: "Scale", required: true, done: true }] } });
        expect(result.stages.map(stage => stage.name)).toEqual(["A", "B"]);
        expect(result.index).toBe(1);
        expect(result.criteria).toEqual([{ name: "Scale", required: true, done: true }]);
    });

    it("after an early wrap-up, marks where it ended and leaves unreached stages unchecked", () => {
        expect(states({ interview: { stage: "High Level Design", completed: true } })).toEqual(["done", "ended", "upcoming", "upcoming", "upcoming", "upcoming", "upcoming"]);
    });

    it("shows every stage as upcoming while the stage is unknown", () => {
        expect(sheets(undefined).stages.map(stage => stage.name)).toEqual(DEFAULT_STAGES);
        expect(states({ interview: { stage: "Unknown stage" } }).every(state => state === "upcoming")).toBe(true);
        expect(sheets(null).index).toBe(-1);
    });
});
