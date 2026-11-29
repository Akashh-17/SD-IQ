import { logError } from "../utils/logger.js";
import { SessionService } from "../services/interview/session.service.js";
import { agent } from "./interview.controller.js";

// The stages of this interview and how far the current one has got.
export function stageProgress(values) {

    const stages = values?.knowledge?.interview?.stages;

    if (!Array.isArray(stages) || !stages.length) return undefined;

    const interview = values.interview ?? {};

    const done = new Set(interview.objective?.completedCriteria ?? []);

    return {

        stages: stages.map(stage => stage.name),

        stage: interview.stage,

        completed: Boolean(interview.completed),

        criteria: (interview.objective?.completionCriteria ?? []).map(criterion => ({

            name: criterion.name,

            required: Boolean(criterion.required),

            done: done.has(criterion.name)

        }))

    };

}

export async function getInterviewState(req, res) {

    try {

        const { interviewId } = req.params;

        const session = await SessionService.get(interviewId);

        if (!session) {

            return res.status(404).json({

                message: "Interview not found"

            });

        }

        // Keep session reads available even if the optional live-stage lookup fails.
        let stage, progress;
        try {
            const state = await agent?.getState({ configurable: { thread_id: interviewId } });
            stage = state?.values?.interview?.stage;
            progress = stageProgress(state?.values);
        } catch { /* Existing metadata/graph remains useful during checkpoint outages. */ }

        res.json({

            interview: { ...session.interview, ...(typeof stage === "string" ? { stage } : {}) },

            transcript: session.transcript,

            graph: session.graph,

            // Full whiteboard drawing, so the canvas restores exactly on reload
            scene: session.scene ?? null,

            report: session.report,

            // Drives the interview room's title block: "sheet n of 7" and the
            // current stage's checklist. Only names and done flags, never the
            // rubric's concepts or scoring guidance.
            ...(progress ? { progress } : {})

        });

    }

    catch (err) {

        logError(err);

        res.status(500).json({

            message: err.message

        });

    }

}
