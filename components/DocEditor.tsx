"use client";

import { useWorkspaceEditors } from "@/components/workspaceEditorsContext";
import { outpostDarkTheme } from "@/lib/blacknote-theme";
import { bytesToBase64, type Block } from "@blocknote/core";
import { useCreateBlockNote } from "@blocknote/react";
import React, { useEffect } from "react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import * as Y from "yjs";
import type { Prisma } from "@/lib/generated/prisma/client";
import { saveDocContent } from "@/actions/doc";
import { BlockNoteEditor } from "@blocknote/core";
import { blocksToYDoc, withCollaboration } from "@blocknote/core/yjs";
import { useCollaborativeDoc } from "@/hooks/use-collaborative-doc";
import { useUser } from "@clerk/nextjs";
import { toBase64 } from "@/lib/base64";
import type { SupabaseYjsProvider } from "@/lib/supabase-yjs-provider";
import { colorForUser } from "@/lib/utils";
import { CollaborationExtension } from "@blocknote/core/yjs";

const SAVE_DEBOUNCE_MS = 1000;

type DocEditorProps = {
    workspaceId: string;
    initialContent: Block[] | null;
    initialState: string | null;
};

export function DocEditor({ workspaceId, initialContent, initialState }: DocEditorProps) {
    const { user } = useUser();
    const collab = useCollaborativeDoc(workspaceId, initialState);

    if (!collab || !user) {
        return <div className="p-6 text-sm text-muted-foreground">Loading document...</div>;
    }

    return (
        <CollaborativeEditor
            workspaceId={workspaceId}
            initialContent={initialContent}
            doc={collab.doc}
            provider={collab.provider}
            user={{ name: user.fullName ?? user.username ?? "Anonymous", color: colorForUser(user.id) }}
        />
    );
}

// Split out so the editor is only created once the shared doc is ready — BlockNote binds to
// the Yjs fragment at creation time.
function CollaborativeEditor({
    workspaceId,
    initialContent,
    doc,
    provider,
    user,
}: Omit<DocEditorProps, "initialState"> & {
    doc: Y.Doc;
    provider: SupabaseYjsProvider;
    user: { name: string; color: string };
}) {
    const fragment = doc.getXmlFragment("document-store");
    const editor = useCreateBlockNote({
        extensions: [CollaborationExtension({ fragment, user, provider })],
    });

    // Publish the live editor so the Share dialog can export it.
    const { setDocEditor } = useWorkspaceEditors();
    useEffect(() => {
        setDocEditor(editor);
        return () => setDocEditor(null);
    }, [editor, setDocEditor]);

    // Docs saved before collaboration existed only have JSON — import it once into the shared doc.
    useEffect(() => {
        if (fragment.length === 0 && initialContent?.length) {
            editor.replaceBlocks(editor.document, initialContent);
        }
    }, [editor, fragment, initialContent]);

    // Save only our own edits (remote ones are saved by whoever made them). The server merges
    // the state, and also keeps a readable JSON copy for server-side features.
    useEffect(() => {
        let timeout: ReturnType<typeof setTimeout> | undefined;
        const save = () => {
            timeout = undefined;
            const content = JSON.parse(JSON.stringify(editor.document)) as Prisma.InputJsonValue;
            saveDocContent(workspaceId, toBase64(Y.encodeStateAsUpdate(doc)), content);
        };
        const handleUpdate = (_update: Uint8Array, origin: unknown) => {
            if (origin === provider) return;
            clearTimeout(timeout);
            timeout = setTimeout(save, SAVE_DEBOUNCE_MS);
        };

        doc.on("update", handleUpdate);
        return () => {
            doc.off("update", handleUpdate);
            // Flush a pending save rather than dropping the last edits when leaving the page.
            if (timeout) {
                clearTimeout(timeout);
                save();
            }
        };
    }, [doc, editor, provider, workspaceId]);

    return (
        <div className="h-full overflow-y-auto pt-6">
            <BlockNoteView editor={editor} theme={outpostDarkTheme} />
        </div>
    );
}
