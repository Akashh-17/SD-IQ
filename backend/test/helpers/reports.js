import { ReportService } from "../../src/services/report/report.service.js";

// Wrap-up starts the report in the background; wait for every running job.
export async function drainReports() {
    while (ReportService.jobs.size) await Promise.all([...ReportService.jobs]);
}
