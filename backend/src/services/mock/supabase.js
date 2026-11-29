import { randomUUID } from "node:crypto";

// A thenable query builder, matching the subset used by the application.
export class MemorySupabase {
    tables = { interviews: [], reports: [], graphs: [], custom_problems: [] };
    auth = {
        getUser: async token => {
            const id = /^mock-token-(.+)$/.exec(token ?? "")?.[1];
            return { data: { user: id ? { id, email: `${id}@example.test` } : null }, error: id ? null : { message: "Invalid mock token" } };
        }
    };
    reset() { for (const rows of Object.values(this.tables)) rows.length = 0; }
    // Mirrors the SQL functions in supabase/migrations. Each call checks
    // everything first and then applies all writes together, like one
    // database transaction: it either fully succeeds or changes nothing.
    async rpc(name, args) {
        await Promise.resolve();
        if (name !== "complete_interview") return { data: null, error: { message: `Unsupported mock function: ${name}`, code: "PGRST202" } };
        const { interviews, graphs, reports } = this.tables;
        const existing = interviews.find(row => row.interview_id === args.p_interview_id);
        if (existing && existing.user_id !== args.p_user_id) {
            return { data: null, error: { message: `Interview ${args.p_interview_id} belongs to another user`, code: "42501" } };
        }
        const now = new Date().toISOString();
        const interview = existing ?? { id: randomUUID(), interview_id: args.p_interview_id, user_id: args.p_user_id, created_at: now, started_at: now };
        Object.assign(interview, {
            title: args.p_title, difficulty: args.p_difficulty, problem_difficulty: args.p_problem_difficulty,
            status: "COMPLETED", overall_score: args.p_overall_score, completed_at: args.p_completed_at
        });
        if (!existing) interviews.push(interview);
        const upsertChild = (rows, values) => {
            const row = rows.find(item => item.interview_id === interview.id);
            if (row) Object.assign(row, structuredClone(values));
            else rows.push({ id: randomUUID(), interview_id: interview.id, created_at: now, ...structuredClone(values) });
        };
        upsertChild(graphs, { graph: args.p_graph, analysis: args.p_analysis });
        const report = args.p_report ?? {};
        upsertChild(reports, {
            summary: report.summary ?? "", strengths: report.strengths ?? [], weaknesses: report.weaknesses ?? [],
            recommendations: report.recommendations ?? [], stage_breakdown: report.stageBreakdown ?? [],
            transcript: args.p_transcript ?? [], report
        });
        return { data: interview.id, error: null };
    }
    from(table) {
        if (!Object.hasOwn(this.tables, table)) throw new Error(`Unsupported mock table: ${table}`);
        const filters = [];
        let operation = "select", payload, conflict = "id", cardinality, range, promise;
        const orderings = [];
        const query = {
            select: () => query,
            eq: (key, value) => { filters.push(row => row[key] === value); return query; },
            in: (key, values) => { filters.push(row => values.includes(row[key])); return query; },
            order: (key, options = {}) => { orderings.push({ key, ascending: options.ascending !== false }); return query; },
            range: (from, to) => { range = [from, to]; return query; },
            insert: rows => { operation = "insert"; payload = rows; return query; },
            upsert: (rows, options = {}) => { operation = "upsert"; payload = rows; conflict = options.onConflict ?? "id"; return query; },
            delete: () => { operation = "delete"; return query; },
            single: () => { cardinality = "single"; return query; },
            maybeSingle: () => { cardinality = "maybe"; return query; },
            then: (resolve, reject) => {
                promise ??= Promise.resolve().then(() => {
                    let rows = this.tables[table];
                    let result;
                    if (operation === "insert" || operation === "upsert") {
                        result = (Array.isArray(payload) ? payload : [payload]).map(input => {
                            const old = operation === "upsert" && rows.find(row => row[conflict] === input[conflict]);
                            if (old) { Object.assign(old, structuredClone(input)); return old; }
                            const row = { id: randomUUID(), created_at: new Date().toISOString(), started_at: new Date().toISOString(), ...structuredClone(input) };
                            rows.push(row);
                            return row;
                        });
                    } else {
                        result = rows.filter(row => filters.every(filter => filter(row)));
                        if (operation === "delete") this.tables[table] = rows.filter(row => !result.includes(row));
                    }
                    if (orderings.length) result = [...result].sort((a, b) => {
                        for (const { key, ascending } of orderings) {
                            const order = String(a[key]).localeCompare(String(b[key])) * (ascending ? 1 : -1);
                            if (order) return order;
                        }
                        return 0;
                    });
                    if (range) result = result.slice(range[0], range[1] + 1);
                    if (cardinality && (result.length > 1 || (cardinality === "single" && result.length !== 1))) {
                        return { data: null, error: { message: "Unexpected number of rows", code: "PGRST116" } };
                    }
                    return { data: structuredClone(cardinality ? result[0] ?? null : result), error: null };
                });
                return promise.then(resolve, reject);
            }
        };
        return query;
    }
}
