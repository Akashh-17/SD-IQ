import { Search } from "lucide-react";
import { Input } from "../ui";
import PageHeader from "../layout/PageHeader";

export default function ProblemHeader({ search, onSearch }: { search: string; onSearch: (value: string) => void }) {
    return <PageHeader label="Practice" title="Choose a problem"
        aside={<Input id="problem-search" label="Search problems" icon={Search} placeholder="Title or concept, e.g. caching" value={search} onChange={event => onSearch(event.target.value)} />}>
        Each problem comes with a brief, seven interview stages and a scoring guide. Or bring any topic below.
    </PageHeader>;
}
