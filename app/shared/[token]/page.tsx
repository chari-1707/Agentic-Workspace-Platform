import { DocViewer } from "@/components/DocEditorLoader";
import { Badge } from "@/components/ui/badge";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { getEntitlements, workspaceOwnerId, workspaceOwnerSelect } from "@/lib/billing";
import { prisma } from "@/lib/prisma";
import type { Block } from "@blocknote/core";
import { Eye } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { TLEditorSnapshot } from "tldraw";
import { CanvasViewer } from "./_components/CanvasViewer";

// Cache per request so generateMetadata and the page share one Postgres + Clerk lookup.
const getSharedWorkspace = cache(async (token: string) => {
    if (!token) return null;

    const workspace = await prisma.workspace.findUnique({
        where: { shareToken: token },
        select: {
            name: true,
            ...workspaceOwnerSelect,
            doc: { select: { content: true } },
            canvas: { select: { content: true } },
        },
    });
    if (!workspace) return null;

    const entitlements = await getEntitlements(workspaceOwnerId(workspace));
    if (!entitlements.publicSharing) return null;

    return workspace;
});

export async function generateMetadata({ params }: PageProps<"/shared/[token]">): Promise<Metadata> {
    const { token } = await params;
    const workspace = await getSharedWorkspace(token);

    if (!workspace) {
        return {
            title: "Shared workspace — Outpost",
            robots: { index: false, follow: false },
        };
    }

    return {
        title: `${workspace.name} — Outpost`,
        robots: { index: false, follow: false },
    };
}

export default async function SharedWorkspacePage({ params }: PageProps<"/shared/[token]">) {
    const { token } = await params;

    // Read only the persisted snapshots from Postgres — never connect to live collaboration rooms.
    const workspace = await getSharedWorkspace(token);
    if (!workspace) notFound();

    return (
        <div className="flex h-dvh flex-col overflow-hidden">
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/6 bg-background px-4">
                <div className="flex min-w-0 items-center gap-3">
                    <Link
                        href="/"
                        className="flex size-8 shrink-0 items-center justify-center rounded-md transition-opacity hover:opacity-80"
                    >
                        <Image
                            src="/brand/mascot-dark.png"
                            alt="Outpost home"
                            width={24}
                            height={24}
                            className="size-6"
                        />
                    </Link>
                    <h1 className="truncate text-sm font-medium text-foreground">{workspace.name}</h1>
                    <Badge variant="secondary" className="shrink-0 gap-1">
                        <Eye className="size-3" />
                        View only
                    </Badge>
                </div>
            </header>

            <ResizablePanelGroup orientation="horizontal" className="flex-1">
                <ResizablePanel defaultSize={35} minSize={20}>
                    <DocViewer initialContent={workspace.doc?.content as Block[] | null} />
                </ResizablePanel>
                <ResizableHandle withHandle />
                <ResizablePanel defaultSize={65} minSize={20}>
                    <CanvasViewer snapshot={workspace.canvas?.content as TLEditorSnapshot | null} />
                </ResizablePanel>
            </ResizablePanelGroup>
        </div>
    );
}
