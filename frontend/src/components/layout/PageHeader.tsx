import type { ReactNode } from "react";

// Every workspace page opens the same way: a small sheet label, a plain
// title that says what the page is, and one factual line. No taglines.
export default function PageHeader({ label, title, children, aside }: { label: string; title: ReactNode; children?: ReactNode; aside?: ReactNode }) {
    return <header className="flex flex-col justify-between gap-6 border-b border-border pb-6 lg:flex-row lg:items-end">
        <div className="min-w-0"><p className="sheet-label">{label}</p><h1 className="text-h2">{title}</h1>{children && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{children}</p>}</div>
        {aside && <div className="w-full shrink-0 lg:w-72">{aside}</div>}
    </header>;
}
