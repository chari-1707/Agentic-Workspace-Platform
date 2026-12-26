import { CheckCircle2, MousePointer2, Sparkles } from "lucide-react";
import type { FeatureMockKey } from "@/app/_data/landing";

function MockWindow({ label, status, children }: { label: string; status: string; children: React.ReactNode }) {
    return (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xl shadow-black/40">
            <div className="flex items-center justify-between border-b border-border/80 bg-background/60 px-4 py-2.5">
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="size-2 rounded-full bg-white/15" />
                        <span className="size-2 rounded-full bg-white/15" />
                        <span className="size-2 rounded-full bg-white/15" />
                    </div>
                    <span className="ml-2 font-mono text-[11px] text-muted-foreground">{label}</span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-primary/90 uppercase">
                    <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                    {status}
                </span>
            </div>
            {children}
        </div>
    );
}

function CanvasMock() {
    return (
        <MockWindow label="architecture.canvas" status="Agent drawing">
            <div
                className="relative flex min-h-72 items-center justify-center p-6 sm:min-h-80 sm:p-8"
                style={{
                    backgroundImage: "radial-gradient(oklch(1 0 0 / 0.08) 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                }}
                aria-hidden="true"
            >
                <svg
                    viewBox="0 0 420 220"
                    className="h-auto w-full max-w-md overflow-visible"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    {/* Connectors */}
                    <path d="M108 110H148" stroke="oklch(0.64 0.01 285 / 0.65)" strokeWidth="1.5" />
                    <path d="M142 106L149 110L142 114" stroke="oklch(0.64 0.01 285 / 0.65)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

                    <path d="M258 92C278 92 276 56 298 56" stroke="oklch(0.74 0.16 55 / 0.75)" strokeWidth="1.5" />
                    <path d="M292 52L299 56L292 60" stroke="oklch(0.74 0.16 55 / 0.75)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

                    <path d="M258 128C278 128 276 164 298 164" stroke="oklch(0.64 0.01 285 / 0.65)" strokeWidth="1.5" />
                    <path d="M292 160L299 164L292 168" stroke="oklch(0.64 0.01 285 / 0.65)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

                    {/* Start node */}
                    <rect x="8" y="88" width="100" height="44" rx="8" fill="oklch(0.2 0.006 285)" stroke="oklch(1 0 0 / 0.18)" />
                    <text x="58" y="108" textAnchor="middle" fill="oklch(0.97 0.002 285)" fontSize="10.5" fontWeight="500">
                        User prompt
                    </text>
                    <text x="58" y="121" textAnchor="middle" fill="oklch(0.64 0.01 285)" fontSize="8.5" fontFamily="monospace">
                        /ask
                    </text>

                    {/* Active agent node with dashed selection frame */}
                    <rect
                        x="144"
                        y="76"
                        width="120"
                        height="68"
                        rx="11"
                        stroke="oklch(0.74 0.16 55 / 0.55)"
                        strokeDasharray="4 3"
                    />
                    <rect x="150" y="82" width="108" height="56" rx="8" fill="oklch(0.22 0.025 55)" stroke="oklch(0.74 0.16 55)" strokeWidth="1.5" />
                    <text x="204" y="107" textAnchor="middle" fill="oklch(0.97 0.002 285)" fontSize="11" fontWeight="600">
                        Outpost Agent
                    </text>
                    <text x="204" y="122" textAnchor="middle" fill="oklch(0.82 0.12 58)" fontSize="8.5" fontFamily="monospace">
                        plan + draw
                    </text>

                    {/* Output node: Diagram */}
                    <rect x="300" y="34" width="112" height="44" rx="8" fill="oklch(0.2 0.006 285)" stroke="oklch(0.74 0.16 55 / 0.5)" />
                    <text x="356" y="54" textAnchor="middle" fill="oklch(0.97 0.002 285)" fontSize="10.5" fontWeight="500">
                        Flowchart
                    </text>
                    <text x="356" y="67" textAnchor="middle" fill="oklch(0.64 0.01 285)" fontSize="8.5" fontFamily="monospace">
                        12 nodes
                    </text>

                    {/* Output node: ERD */}
                    <rect x="300" y="142" width="112" height="44" rx="8" fill="oklch(0.2 0.006 285)" stroke="oklch(1 0 0 / 0.18)" />
                    <text x="356" y="162" textAnchor="middle" fill="oklch(0.97 0.002 285)" fontSize="10.5" fontWeight="500">
                        Schema ERD
                    </text>
                    <text x="356" y="175" textAnchor="middle" fill="oklch(0.64 0.01 285)" fontSize="8.5" fontFamily="monospace">
                        4 relations
                    </text>

                    {/* Corner resize handles on dashed box */}
                    <rect x="141.5" y="73.5" width="5" height="5" rx="1" fill="oklch(0.74 0.16 55)" />
                    <rect x="261.5" y="73.5" width="5" height="5" rx="1" fill="oklch(0.74 0.16 55)" />
                    <rect x="141.5" y="141.5" width="5" height="5" rx="1" fill="oklch(0.74 0.16 55)" />
                    <rect x="261.5" y="141.5" width="5" height="5" rx="1" fill="oklch(0.74 0.16 55)" />
                </svg>

                {/* Agent cursor chip */}
                <div className="absolute right-10 bottom-7 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-medium text-primary-foreground shadow-lg shadow-primary/25">
                    <Sparkles className="size-2.5" />
                    Agent
                </div>
            </div>
        </MockWindow>
    );
}

function DocsMock() {
    return (
        <MockWindow label="auth-spec.doc" status="Synced">
            <div className="flex min-h-72 flex-col justify-between p-6 text-left sm:min-h-80 sm:p-8" aria-hidden="true">
                <div className="space-y-4">
                    <div>
                        <p className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                            Spec · v1.2
                        </p>
                        <h4 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                            Auth &amp; Workspace Access
                        </h4>
                    </div>

                    <div className="space-y-2 text-xs leading-relaxed text-muted-foreground">
                        <p>
                            Generated from <span className="font-mono text-foreground/90">architecture.canvas</span>.
                            Signed-out visitors land on the public overview; org members route straight to their board.
                        </p>
                    </div>

                    <div className="rounded-lg border border-primary/25 bg-accent/50 p-3.5">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-primary uppercase">
                            <Sparkles className="size-3" />
                            Summary rewritten by agent
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-accent-foreground/90">
                            Protect dashboard and workspace routes at middleware level while keeping solo and team org
                            modes seamless.
                        </p>
                    </div>

                    <ul className="space-y-2 pt-1 text-xs text-muted-foreground">
                        <li className="flex items-center gap-2">
                            <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                            <span>
                                Allowlist <code className="font-mono text-foreground/90">/dashboard</code> and{" "}
                                <code className="font-mono text-foreground/90">/workspace</code> routes
                            </span>
                        </li>
                        <li className="flex items-center gap-2">
                            <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                            <span>Keep personal accounts enabled alongside orgs</span>
                        </li>
                    </ul>
                </div>
            </div>
        </MockWindow>
    );
}

const BOARD_COLUMNS = [
    {
        title: "Planned",
        cards: [
            { title: "Billing webhooks", tag: "API" },
            { title: "Mobile toolbar", tag: "UI" },
        ],
    },
    {
        title: "Building",
        cards: [
            { title: "Onboarding flow", tag: "UX", active: true },
            { title: "Agent ERD tool", tag: "AI" },
        ],
    },
    {
        title: "Shipped",
        cards: [{ title: "Auth spec", tag: "Docs" }],
    },
] as const;

function BoardMock() {
    return (
        <MockWindow label="acme-org / board" status="2 online">
            <div className="relative min-h-72 p-5 text-left sm:min-h-80 sm:p-6" aria-hidden="true">
                <div className="grid grid-cols-3 gap-3">
                    {BOARD_COLUMNS.map((column) => (
                        <div
                            key={column.title}
                            className="flex flex-col gap-2.5 rounded-lg border border-border/70 bg-background/50 p-2.5"
                        >
                            <div className="flex items-center justify-between px-0.5">
                                <span className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                                    {column.title}
                                </span>
                                <span className="font-mono text-[10px] text-muted-foreground/70">
                                    {column.cards.length}
                                </span>
                            </div>

                            {column.cards.map((card) => (
                                <div
                                    key={card.title}
                                    className={
                                        "active" in card && card.active
                                            ? "rounded-md border border-primary/50 bg-accent/60 p-2.5 shadow-sm"
                                            : "rounded-md border border-border bg-card p-2.5"
                                    }
                                >
                                    <p className="text-[11px] font-medium leading-snug text-foreground">{card.title}</p>
                                    <span className="mt-2 inline-block rounded bg-white/6 px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                                        {card.tag}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>

                {/* Live cursor 1 */}
                <div className="pointer-events-none absolute top-[54%] left-[44%] flex items-start gap-0.5">
                    <MousePointer2 className="size-3.5 fill-primary text-primary drop-shadow" />
                    <span className="mt-3 rounded-full bg-primary px-1.5 py-0.5 font-mono text-[9px] font-medium text-primary-foreground shadow">
                        Maya
                    </span>
                </div>

                {/* Live cursor 2 */}
                <div className="pointer-events-none absolute right-[16%] bottom-[24%] flex items-start gap-0.5">
                    <MousePointer2 className="size-3.5 fill-sky-400 text-sky-400 drop-shadow" />
                    <span className="mt-3 rounded-full bg-sky-400 px-1.5 py-0.5 font-mono text-[9px] font-medium text-zinc-950 shadow">
                        Dev
                    </span>
                </div>
            </div>
        </MockWindow>
    );
}

export function FeatureMock({ type }: { type: FeatureMockKey }) {
    switch (type) {
        case "canvas":
            return <CanvasMock />;
        case "docs":
            return <DocsMock />;
        case "board":
            return <BoardMock />;
    }
}
