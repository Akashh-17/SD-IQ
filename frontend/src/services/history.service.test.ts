import { afterEach, expect, it, vi } from "vitest";
import { getHistory } from "./history.service";

vi.mock("./auth.service", () => ({ getSession: async () => ({ access_token: "token" }) }));
afterEach(() => vi.unstubAllGlobals());

const page = (rows: unknown[], next?: string) => new Response(JSON.stringify(rows), {
    status: 200, headers: next ? { "X-Next-Cursor": next } : {}
});

it("follows the cursor across pages and drops rows repeated by a page shift", async () => {
    const fetch = vi.fn()
        .mockResolvedValueOnce(page([{ interview_id: "c" }, { interview_id: "b" }], "100"))
        .mockResolvedValueOnce(page([{ interview_id: "b" }, { interview_id: "a" }]));
    vi.stubGlobal("fetch", fetch);
    expect(await getHistory()).toEqual([{ interview_id: "c" }, { interview_id: "b" }, { interview_id: "a" }]);
    expect(fetch.mock.calls.map(([url]) => new URL(url).search)).toEqual(["?limit=100&cursor=0", "?limit=100&cursor=100"]);
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer token");
});

it("fails instead of returning a partial history", async () => {
    vi.stubGlobal("fetch", vi.fn()
        .mockResolvedValueOnce(page([{ interview_id: "a" }], "100"))
        .mockResolvedValueOnce(new Response("{}", { status: 500 })));
    await expect(getHistory()).rejects.toThrow("Unable to fetch history");
});
