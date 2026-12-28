# Agentic Workspace Platform

An AI-powered collaborative workspace for creating documents, designing diagrams, and managing projects in one place. It combines a tool-calling AI agent with real-time document collaboration, an interactive whiteboard, personal and team workspaces, and subscription-based access to features.

**Deployment:** Vercel · **Status:** Portfolio project with demo billing

**[Live Demo](https://agentic-workspace-platform.vercel.app/)**

## Features

| Feature | What it does |
| --- | --- |
| AI workspace agent | Generates and edits documents, diagrams, and ER models using natural language. |
| Collaborative documents | Synchronizes concurrent edits using BlockNote, Yjs CRDTs, and Supabase Realtime. |
| Interactive whiteboard | Supports diagrams and custom ERD shapes using tldraw. |
| Workspace management | Organizes personal and team workspaces in a Kanban dashboard. |
| SaaS access controls | Uses Clerk organizations, plan entitlements, and monthly AI prompt quotas. |
| Sharing and export | Supports token-based read-only sharing and browser-based PDF export. |

## Architecture

```mermaid
flowchart TD
    U["User / Browser"] --> W["Next.js Workspace"]
    W --> A["Agent API - Vercel AI SDK"]
    A <--> G["Google Gemini"]
    A -->|"Tool calls"| W
    W --> D["BlockNote + Yjs"]
    W --> T["tldraw Canvas"]
    D <-->|"Document updates"| S["Supabase Realtime"]
    W --> SA["Next.js Server Actions"]
    SA --> P["Prisma ORM"]
    P --> DB[("Supabase PostgreSQL")]
    W <--> CL["Clerk Auth / Organizations / Billing"]
```

### Engineering highlights

- **Agent execution:** The server sends contextual summaries of the document and canvas to Gemini. The model selects tools, and the browser executes those tools against the live editors. This lets the agent modify existing workspace content rather than only generate chat responses.
- **Collaboration:** Yjs merges concurrent document changes, while Supabase Realtime broadcasts updates.
- **Persistence and entitlements:** Next.js Server Actions manage stored workspace state through Prisma and PostgreSQL. Clerk plan entitlements determine feature availability and prompt limits.

## Tech stack

| Area                   | Choice                                                                         |
| ---------------------- | ------------------------------------------------------------------------------ |
| Framework              | [Next.js](https://nextjs.org) (App Router, Server Actions)                     |
| Auth, orgs and billing | [Clerk](https://clerk.com) (Organizations and Clerk Billing)                   |
| Database and realtime  | [Supabase](https://supabase.com) (Postgres and Realtime)                       |
| ORM                    | [Prisma](https://www.prisma.io)                                                |
| AI                     | [Vercel AI SDK](https://ai-sdk.dev) with Google Gemini                         |
| Canvas | [tldraw](https://tldraw.dev) (hobby license) |
| Docs                   | [BlockNote](https://www.blocknotejs.org) and [Yjs](https://yjs.dev)            |
| UI                     | [Tailwind CSS](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com) |


## Try the application

1. Sign in and create a personal workspace or select an organization.
2. Ask the AI agent to draft a document or draw an ER diagram.
3. Edit the generated document and canvas directly. Use two signed-in accounts with access to the same workspace to try document collaboration.
4. Try a plan with sharing and PDF export enabled to publish a read-only link or download the document.

## Project structure

```
app/
  page.tsx                  Landing page
  (main)/dashboard/         Prompt box and recent workspaces
  (main)/workspaces/        Kanban board of all workspaces
  (main)/workspace/[id]/    The workspace: doc, canvas and agent
  shared/[token]/           Public read-only view
  api/agent/                The agent: Gemini, tools and prompt limits
actions/                    Server Actions (workspaces, docs, canvas, usage)
components/                 Shared UI (a page's own components live in its _components/ folder)
  EntityTable/              The custom ERD table shape for tldraw
hooks/                      Agent chat, collaborative doc and more
lib/
  agent-tools.ts            Every agent tool's description and schema
  agent-canvas.ts           Canvas tools, run in the browser
  agent-doc.ts              Doc tools, run in the browser
  billing.ts                Plan lookup from Clerk and prompt usage
  plan-limits.ts            Free limits and upgrade messages
  supabase-yjs-provider.ts  Syncs the doc over Supabase Realtime
prisma/                     Database schema and migrations
```


## Production considerations

The deployment is a working portfolio demonstration, not a claim of production readiness at scale.

| Current implementation | Before a production launch |
| --- | --- |
| Public Supabase Realtime broadcast channels | Use private channels, authenticated with Clerk and authorized per workspace. |
| Client-side PDF export | Enforce export entitlement checks server-side if required. |
| Clerk development billing gateway | Configure live payment processing and test the billing lifecycle. |
| Clerk experimental billing components | Keep dependencies pinned and test upgrades. |


## Scripts

| Command         | What it does               |
| --------------- | -------------------------- |
| `npm run dev`   | Start the dev server       |
| `npm run build` | Production build           |
| `npm run start` | Serve the production build |
| `npm run lint`  | Lint with ESLint           |
| `npm run seed -- you@email.com [org_id]` | Add demo workspaces (sign in once first) |

After changing `prisma/schema.prisma`, create and apply a migration, run `npx prisma generate`, and restart the dev server.

## License

This project is licensed under the [GNU General Public License v3.0 (GPL-3.0)](LICENSE). The PDF export uses BlockNote's [`@blocknote/xl-pdf-exporter`](https://www.blocknotejs.org/docs/features/export/pdf), which is dual-licensed under GPL-3.0 or a commercial license.

You may use, modify, and distribute the GPL-licensed code, including commercially, subject to the GPL-3.0 requirements. When distributing a covered version, preserve applicable copyright and license notices and make the corresponding source code available under GPL-3.0.

A [BlockNote commercial license](https://www.blocknotejs.org/pricing) is available for proprietary use of its XL packages, but does not remove GPL obligations for any other GPL-covered code in this project. Third-party dependencies remain subject to their own license terms. This personal portfolio project uses tldraw with a hobby license key.
