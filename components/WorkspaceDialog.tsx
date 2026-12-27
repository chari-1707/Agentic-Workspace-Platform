"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
// import { createWorkspace, updateWorkspace } from "@/actions/workspace";
import { useUpgradeDialog } from "@/components/UpgradeDialog";
import { UPGRADE_REASONS } from "@/lib/plan-limits";
// import { useFetch } from "@/hooks/use-fetch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useFetch } from "@/hooks/use-fetch";
import { createWorkspace } from "@/actions/workspace";
import { toast } from "sonner";

// type EditableWorkspace = { id: string; name: string; description: string | null };

// Creates a workspace, or edits one when `workspace` is passed. Opens from its own `trigger`,
// or from outside via `open`/`onOpenChange` (e.g. a card's dropdown menu).
export function WorkspaceDialog({ trigger }: { trigger: React.ReactNode }) {
    const [internalOpen, setInternalOpen] = useState(false);
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create a workspace</DialogTitle>
                </DialogHeader>

                <WorkspaceForm onDone={() => setOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}

function WorkspaceForm({ onDone }: { onDone: () => void }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const router = useRouter();

    const { fn: createWorkspaceFn, loading } = useFetch(createWorkspace);
    // const { fn: updateWorkspaceFn, loading: updating } = useFetch(updateWorkspace);
    // const loading = creating || updating;
    const openUpgrade = useUpgradeDialog();

    const handleSubmit = async () => {
        // if (workspace) {
        //     const updated = await updateWorkspaceFn(workspace.id, name, description);
        //     if (updated) onDone();
        //     return;
        // }
        const result = await createWorkspaceFn(name, description);
        if (!result) return;
        onDone();
        if ("limit" in result) return openUpgrade(UPGRADE_REASONS[result.limit]);
        toast.success("Workspace is created");
        router.push(`/workspace/${result.workspace.id}`);
    };

    return (
        <>
            <div className="space-y-2">
                <Label htmlFor="workspace-name">Name</Label>
                <Input
                    id="workspace-name"
                    placeholder="Q1 Marketing Launch"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleSubmit()}
                    autoFocus
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="workspace-description">
                    Description <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Textarea
                    id="workspace-description"
                    placeholder="What's this workspace for?"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    rows={3}
                />
            </div>
            <DialogFooter>
                <Button onClick={handleSubmit} disabled={loading || !name.trim()}>
                    {loading ? "creating" : "Create"}
                </Button>
            </DialogFooter>
        </>
    );
}
