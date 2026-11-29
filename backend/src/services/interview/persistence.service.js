import { supabase } from "../../config/supabase.js";

export class PersistenceService {

    // Publishes a finished interview in ONE database transaction:
    // the Postgres function complete_interview (see
    // supabase/migrations/20261123000300_complete_interview.sql) marks the
    // interview COMPLETED together with its whiteboard and report.
    // Either all three are saved or none are, so history can never show a
    // completed interview without a report. Safe to retry: every write is
    // an upsert keyed on the interview.
    static async save(session) {

        const completedAt = new Date().toISOString();
        const startedAt = session.interview.startedAt;
        // Replay/timing metadata lives in the existing report JSON column.
        const reportContext = {
            ...(session.interview.problemId ? { problemId: session.interview.problemId } : {}),
            ...(Number.isFinite(startedAt) ? {
                startedAt,
                completedAt,
                durationMs: Math.max(0, new Date(completedAt).getTime() - startedAt)
            } : {})
        };

        const { data: id, error } = await supabase.rpc("complete_interview", {

            p_interview_id: session.interview.interviewId,

            p_user_id: session.interview.userId,

            p_title: session.interview.title,

            p_difficulty: session.interview.difficulty ?? "SDE1",

            p_problem_difficulty: session.interview.problemDifficulty ?? "Medium",

            // null when no answer was scored (see reportGenerator.js)
            p_overall_score: session.report?.overallScore ?? null,

            p_completed_at: completedAt,

            p_graph: {

                nodes: session.graph?.nodes ?? [],

                edges: session.graph?.edges ?? [],

                // Full drawing for the report's read-only whiteboard
                ...(session.scene ? { scene: session.scene } : {})

            },

            p_analysis: session.graph?.analysis ?? {},

            p_report: { ...session.report, ...reportContext },

            p_transcript: session.transcript ?? []

        });

        if (error)
            throw error;

        session.interview.status = "COMPLETED";

        return { id };

    }

    // =====================================================
    // Load Report
    // =====================================================

    static async getReport(interviewId, { userId, includeGraph = false } = {}) {

        // =====================================================
        // Interview
        // =====================================================

        const {

            data: interview,

            error: interviewError

        } = await supabase

            .from("interviews")

            .select("*")

            .eq(

                "interview_id",

                interviewId

            )

            .maybeSingle();

        if (interviewError)

            throw interviewError;

        // Not finished yet, or no such interview
        if (!interview || (userId && interview.user_id !== userId))

            return null;

        // =====================================================
        // Report
        // =====================================================

        const {

            data: report,

            error: reportError

        } = await supabase

            .from("reports")

            .select("*")

            .eq(

                "interview_id",

                interview.id

            )

            .maybeSingle();

        if (reportError)

            throw reportError;

        if (!report)

            return null;

        // Status/lock checks keep their existing light read path. The owner-only
        // report view opts into the durable snapshot after ownership is checked.
        let graph;
        if (includeGraph) {
            const { data: snapshot, error } = await supabase
                .from("graphs")
                .select("graph, analysis")
                .eq("interview_id", interview.id)
                .maybeSingle();
            if (error) throw error;
            graph = snapshot ? { ...snapshot.graph, analysis: snapshot.analysis } : null;
        }

        // =====================================================
        // Flatten Response
        // =====================================================

        return {

            interview,

            ...(includeGraph ? { graph } : {}),

            report: {

                ...report.report,

                summary: report.summary,

                strengths: report.strengths,

                weaknesses: report.weaknesses,

                recommendations: report.recommendations,

                stageBreakdown: report.stage_breakdown,

                transcript: report.transcript,

                createdAt: report.created_at

            }

        };

    }
}
