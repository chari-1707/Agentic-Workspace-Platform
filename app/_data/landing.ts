export type FeatureMockKey = "canvas" | "docs" | "board";
export type FeatureIconKey = "pen-tool" | "file-text" | "kanban";

export interface LandingFeature {
    id: string;
    icon: FeatureIconKey;
    title: string;
    description: string;
    bullets: [string, string, string];
    mock: FeatureMockKey;
}

export const HERO_CONTENT = {
    eyebrow: "Early access",
    headline: {
        before: "An ",
        highlight: "outpost",
        after: " for whatever you're building",
    },
    subtitle:
        "An AI agent that draws and writes alongside you and your team, live — docs and canvas in one shared workspace.",
    primaryCta: {
        label: "Start building free",
        href: "/sign-up",
    },
    secondaryCta: {
        label: "See how it works",
        href: "#how-it-works",
    },
    video: {
        poster: "/videos/hero-poster.jpg",
        webm: "/videos/hero.webm",
        mp4: "/videos/hero.mp4",
    },
} as const;

export const AUDIENCE_STRIP = {
    label: "Built for",
    groups: ["product teams", "founders", "solo builders", "agencies", "consultants"],
} as const;

export const FEATURES_SECTION = {
    eyebrow: "Workspace",
    headline: "One agent, one workspace, your whole team",
    features: [
        {
            id: "canvas",
            icon: "pen-tool",
            title: "Canvas",
            description:
                "An infinite whiteboard where the agent draws flowcharts, ERDs, architecture diagrams and org charts shape by shape, and edits them in place when you ask.",
            bullets: [
                "Generates structured flowcharts, ERDs, and system diagrams in real time",
                "Edits existing shapes and connections in place from a single prompt",
                "Infinite pan-and-zoom surface ready for brainstorming at any scale",
            ],
            mock: "canvas",
        },
        {
            id: "docs",
            icon: "file-text",
            title: "Docs",
            description:
                "A block editor where the agent turns a diagram into a written spec, and rewrites or summarizes sections on command.",
            bullets: [
                "Converts canvas diagrams into clean, structured product and tech specs",
                "Rewrites, expands, or summarizes any section without leaving the doc",
                "Lives beside your canvas so plans and diagrams never drift apart",
            ],
            mock: "docs",
        },
        {
            id: "team-board",
            icon: "kanban",
            title: "Team board",
            description:
                "A kanban board of every workspace in your org, with live cursors so teammates can jump in together.",
            bullets: [
                "Tracks every workspace across your org from idea to shipped",
                "Live multiplayer cursors show who is exploring or editing right now",
                "Jump straight from a card into its paired doc and canvas",
            ],
            mock: "board",
        },
    ] satisfies readonly LandingFeature[],
} as const;

export interface WorkflowStep {
    step: string;
    title: string;
    description: string;
}

export const HOW_IT_WORKS_SECTION = {
    eyebrow: "How it works",
    headline: "From rough idea to shared blueprint",
    steps: [
        {
            step: "01",
            title: "Describe it",
            description:
                "Drop a rough prompt, system idea, or project brief into your workspace. No rigid templates or setup required.",
        },
        {
            step: "02",
            title: "Watch the agent draw",
            description:
                "See flowcharts, ERDs, and paired written specs build out live — shape by shape on the canvas, block by block in the doc.",
        },
        {
            step: "03",
            title: "Keep iterating together",
            description:
                "Refine diagrams in place, rewrite sections on command, and invite teammates into the same board with live cursors.",
        },
    ] satisfies readonly WorkflowStep[],
} as const;

export const PRICING_SECTION = {
    eyebrow: "Pricing",
    headline: "Pricing is on the map",
    placeholder: {
        badge: "Free during early access",
        title: "Plans coming soon",
        description:
            "Outpost is free to explore while we're in early access. Simple pricing for solo builders and growing teams will be shared here soon.",
    },
} as const;

export const CLOSING_CTA = {
    headline: {
        before: "Set up your ",
        highlight: "outpost",
        after: " in seconds",
    },
    subtitle: "Bring your team, your rough ideas, and an AI agent that builds right alongside you.",
    cta: {
        label: "Start building free",
        href: "/sign-up",
    },
    mascot: {
        src: "/brand/mascot-dark.png",
        alt: "Outpost mascot",
    },
} as const;

export const FOOTER_CONTENT = {
    credit: "developed by Chari",
} as const;

