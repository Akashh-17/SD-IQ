import { useEffect, useState } from "react";
import { getSession } from "../../services/auth.service";
import PageHeader from "../layout/PageHeader";
import type { HistoryItem } from "../history/history.model";

// Greeting plus a factual one-line summary of where the user's practice stands
export default function DashboardHeader({ history }: { history?: HistoryItem[] }) {
    const [name, setName] = useState("engineer");
    useEffect(() => {
        let active = true;
        getSession().then(session => {
            const user = session?.user;
            const display = typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name.trim().split(" ")[0] : user?.email?.split("@")[0];
            if (active && display) setName(display.slice(0, 40));
        }).catch(() => {});
        return () => { active = false; };
    }, []);
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const completed = history?.filter(item => item.status === "completed").length ?? 0;
    const open = history?.filter(item => item.status === "active").length ?? 0;
    const summary = !history ? undefined : !history.length ? "No interviews yet. Pick a problem to set your baseline."
        : `${completed} interview${completed === 1 ? "" : "s"} completed${open ? ` · ${open} in progress` : ""}.`;
    return <PageHeader label="Overview" title={`${greeting}, ${name}.`}>{summary}</PageHeader>;
}
