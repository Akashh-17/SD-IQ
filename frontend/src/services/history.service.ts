import { getSession } from "./auth.service";
import { API_URL } from "../config";

const PAGE_SIZE = 100;
// Safety stop: 50 pages = 5,000 interviews
const MAX_PAGES = 50;

// The API returns history in pages (newest first). History, Progress and
// the dashboard need the whole list for their charts and best scores, so
// this follows X-Next-Cursor until the last page. Each request stays small.
export async function getHistory() {

    const session = await getSession();

    const rows: { interview_id?: unknown }[] = [];

    const seen = new Set<unknown>();

    let cursor: string | null = "0";

    for (let page = 0; cursor !== null && page < MAX_PAGES; page++) {

        const res: Response = await fetch(

            `${API_URL}/api/history?limit=${PAGE_SIZE}&cursor=${encodeURIComponent(cursor)}`,

            {

                headers: {

                    Authorization:

                        `Bearer ${session?.access_token}`

                }

            }

        );

        if (!res.ok)

            throw new Error("Unable to fetch history");

        const body: unknown = await res.json();

        if (!Array.isArray(body))

            throw new Error("Unable to fetch history");

        // An interview started while paging can shift rows by one
        for (const row of body) {

            const key = row?.interview_id ?? row;

            if (seen.has(key)) continue;

            seen.add(key);

            rows.push(row);

        }

        cursor = res.headers.get("X-Next-Cursor");

    }

    return rows;

}
