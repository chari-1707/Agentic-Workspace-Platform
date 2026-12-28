"use client";

import type { Block } from "@blocknote/core";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { useCreateBlockNote } from "@blocknote/react";
import { outpostDarkTheme } from "@/lib/blacknote-theme";

export function DocViewer({ initialContent }: { initialContent: Block[] | null }) {
    const editor = useCreateBlockNote({
        initialContent: initialContent?.length ? initialContent : undefined,
    });

    if (!initialContent?.length) {
        return <div className="p-6 text-sm text-muted-foreground">This document is empty.</div>;
    }

    return (
        <div className="h-full overflow-y-auto pt-6">
            <BlockNoteView editor={editor} editable={false} theme={outpostDarkTheme} />
        </div>
    );
}

