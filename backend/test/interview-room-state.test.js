import { beforeAll, beforeEach, expect, it } from "vitest";
import express from "express";
import request from "supertest";
import routes from "../src/routes/interview.routes.js";
import { initializeAgent, agent } from "../src/controllers/interview.controller.js";
import { redis } from "../src/config/redis.js";
import { supabase } from "../src/config/supabase.js";
const app = express(); app.use(express.json()); app.use("/api/interview", routes);
const post = (route, body) => request(app).post(`/api/interview/${route}`).set("Authorization", "Bearer mock-token-a").send(body);
beforeAll(initializeAgent);
beforeEach(() => { redis.reset(); supabase.reset(); });
it("exposes the live graph stage without losing session metadata or ownership", async () => {
    const start = await post("start", { problemId: "url_shortener", difficulty: "SDE1" });
    const id = start.body.interviewId;
    await post("initialize", { interviewId: id });
    const graph = await agent.getState({ configurable: { thread_id: id } });
    const state = await request(app).get(`/api/interview/state/${id}`).set("Authorization", "Bearer mock-token-a");
    expect(state.status).toBe(200);
    expect(state.body.interview.stage).toBe(graph.values.interview.stage);
    expect(state.body.interview.title).toBe("Design TinyURL");
    expect(state.body.interview.startedAt).toEqual(expect.any(Number));
    expect((await request(app).get(`/api/interview/state/${id}`).set("Authorization", "Bearer mock-token-b")).status).toBe(404);
});

it("sends the stage list and current checklist for the title block, without rubric details", async () => {
    const start = await post("start", { problemId: "url_shortener", difficulty: "SDE1" });
    const id = start.body.interviewId;
    await post("initialize", { interviewId: id });
    const { body } = await request(app).get(`/api/interview/state/${id}`).set("Authorization", "Bearer mock-token-a");
    expect(body.progress.stages).toEqual(["Requirements", "High Level Design", "Core Flow", "Data Model", "Reliability", "Scaling", "Tradeoffs"]);
    expect(body.progress.stage).toBe("Requirements");
    expect(body.progress.completed).toBe(false);
    expect(body.progress.criteria.length).toBeGreaterThan(0);
    for (const criterion of body.progress.criteria) expect(Object.keys(criterion).sort()).toEqual(["done", "name", "required"]);
    expect(body.progress.criteria.every(criterion => criterion.done === false)).toBe(true);
    // An answer that covers criteria is reflected after the turn
    await post("message", { interviewId: id, message: "Users shorten links and get redirected; 100M writes a month, 100:1 reads, low latency and high availability." });
    const after = (await request(app).get(`/api/interview/state/${id}`).set("Authorization", "Bearer mock-token-a")).body.progress;
    expect(after.criteria.some(criterion => criterion.done) || after.stage !== "Requirements").toBe(true);
});
