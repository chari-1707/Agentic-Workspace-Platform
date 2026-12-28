"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Check, Copy, ExternalLink, FileText, Loader2, Lock, PenTool, RefreshCw, Share2 } from "lucide-react";
import { toast } from "sonner";
import { setWorkspaceSharing } from "@/actions/workspace";
import { useUpgradeDialog } from "@/components/UpgradeDialog";
import { useWorkspaceEditors } from "@/components/workspaceEditorsContext";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { UPGRADE_REASONS } from "@/lib/plan-limits";

interface ShareDialogProps {
    workspaceId: string;
    workspaceName: string;
    initialShareToken: string | null;
    canShare: boolean;
    canExportPdf: boolean;
}

const emptySubscribe = () => () => {};

function safeFileName(name: string) {
    const cleaned = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return cleaned || "workspace";
}

function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}

async function copyText(text: string) {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }

    // Fallback for non-secure origins where navigator.clipboard isn't available.
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    if (!ok) throw new Error("Copy failed");
}

export function ShareDialog({
    workspaceId,
    workspaceName,
    initialShareToken,
    canShare,
    canExportPdf,
}: ShareDialogProps) {
    const [open, setOpen] = useState(false);
    const [prevInitialToken, setPrevInitialToken] = useState(initialShareToken);
    const [shareToken, setShareToken] = useState<string | null>(initialShareToken);
    const [shareAction, setShareAction] = useState<"toggle" | "reset" | null>(null);
    const [shareError, setShareError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [exporting, setExporting] = useState<"doc" | "canvas" | null>(null);
    const upgradeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    if (prevInitialToken !== initialShareToken) {
        setPrevInitialToken(initialShareToken);
        setShareToken(initialShareToken);
    }

    const origin = useSyncExternalStore(
        emptySubscribe,
        () => window.location.origin,
        () => "",
    );

    const { docEditor, canvasEditor } = useWorkspaceEditors();
    const openUpgrade = useUpgradeDialog();

    const isUpdatingShare = shareAction !== null;
    const sharePath = shareToken ? `/shared/${shareToken}` : "";
    const shareUrl = shareToken ? `${origin}${sharePath}` : "";

    const requestUpgrade = (reason: (typeof UPGRADE_REASONS)[keyof typeof UPGRADE_REASONS]) => {
        setOpen(false);
        if (upgradeTimer.current) clearTimeout(upgradeTimer.current);
        // Let the modal ShareDialog finish closing so its overlay/focus trap doesn't collide
        // with the non-modal UpgradeDialog (which hosts Clerk's PricingTable drawer).
        upgradeTimer.current = setTimeout(() => {
            upgradeTimer.current = null;
            openUpgrade(reason);
        }, 120);
    };

    const handleToggleSharing = async (checked: boolean) => {
        if (!canShare && (checked || !shareToken)) {
            requestUpgrade(UPGRADE_REASONS.sharing);
            return;
        }

        setShareError(null);
        setShareAction("toggle");
        try {
            const result = await setWorkspaceSharing(workspaceId, checked);
            if ("limit" in result) {
                requestUpgrade(UPGRADE_REASONS[result.limit]);
                return;
            }
            if (checked && !result.shareToken) {
                const message = "Server did not return a share link token.";
                setShareError(message);
                toast.error(message);
                return;
            }
            setShareToken(result.shareToken);
            setCopied(false);
            toast.success(checked ? "Public link enabled" : "Public link disabled");
        } catch (error) {
            const message = error instanceof Error ? error.message : "Could not update sharing";
            setShareError(message);
            toast.error(message);
        } finally {
            setShareAction(null);
        }
    };

    const handleResetToken = async () => {
        if (!canShare) {
            requestUpgrade(UPGRADE_REASONS.sharing);
            return;
        }

        setShareError(null);
        setShareAction("reset");
        try {
            const result = await setWorkspaceSharing(workspaceId, true);
            if ("limit" in result) {
                requestUpgrade(UPGRADE_REASONS[result.limit]);
                return;
            }
            if (!result.shareToken) {
                const message = "Server did not return a new share link token.";
                setShareError(message);
                toast.error(message);
                return;
            }
            setShareToken(result.shareToken);
            setCopied(false);
            toast.success("Link reset — previous link no longer works");
        } catch (error) {
            const message = error instanceof Error ? error.message : "Could not reset link";
            setShareError(message);
            toast.error(message);
        } finally {
            setShareAction(null);
        }
    };

    const handleCopyLink = async () => {
        if (!shareToken) return;
        try {
            await copyText(`${window.location.origin}/shared/${shareToken}`);
            setCopied(true);
            toast.success("Link copied to clipboard");
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("Could not copy link");
        }
    };

    const handleExportDoc = async () => {
        if (!canExportPdf) {
            requestUpgrade(UPGRADE_REASONS.pdfExport);
            return;
        }
        if (!docEditor) return;

        setExporting("doc");
        try {
            const [{ PDFExporter, pdfDefaultSchemaMappings }, { pdf }] = await Promise.all([
                import("@blocknote/xl-pdf-exporter/react-pdf"),
                import("@react-pdf/renderer"),
            ]);
            const exporter = new PDFExporter(docEditor.schema, pdfDefaultSchemaMappings);
            const pdfDocument = await exporter.toReactPDFDocument(docEditor.document);
            const blob = await pdf(pdfDocument).toBlob();
            downloadBlob(blob, `${safeFileName(workspaceName)}-doc.pdf`);
            toast.success("Document exported as PDF");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not export document PDF");
        } finally {
            setExporting(null);
        }
    };

    const handleExportCanvas = async () => {
        if (!canExportPdf) {
            requestUpgrade(UPGRADE_REASONS.pdfExport);
            return;
        }
        if (!canvasEditor) return;

        const shapeIds = [...canvasEditor.getCurrentPageShapeIds()];
        if (shapeIds.length === 0) {
            toast.error("Nothing on the canvas to export yet");
            return;
        }

        setExporting("canvas");
        try {
            const [{ jsPDF }, { url, width, height }] = await Promise.all([
                import("jspdf"),
                canvasEditor.toImageDataUrl(shapeIds, {
                    format: "png",
                    pixelRatio: 2,
                    background: true,
                    darkMode: true,
                }),
            ]);
            const pdf = new jsPDF({
                orientation: width >= height ? "landscape" : "portrait",
                unit: "px",
                format: [width, height],
                hotfixes: ["px_scaling"],
            });
            pdf.addImage(url, "PNG", 0, 0, width, height);
            pdf.save(`${safeFileName(workspaceName)}-canvas.pdf`);
            toast.success("Canvas exported as PDF");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not export canvas PDF");
        } finally {
            setExporting(null);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5">
                    <Share2 className="size-3.5" />
                    Share
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Share workspace</DialogTitle>
                    <DialogDescription>
                        Share a read-only link or export this workspace&apos;s doc and canvas as PDFs.
                    </DialogDescription>
                </DialogHeader>

                {/* Public link */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4">
                        <div className="space-y-0.5">
                            <Label htmlFor="public-link-switch" className="flex items-center gap-2 text-sm font-medium">
                                Public link
                                {!canShare && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium text-primary">
                                        <Lock className="size-2.5" aria-hidden="true" />
                                        Paid only
                                    </span>
                                )}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {canShare
                                    ? "Anyone with the link can view this workspace read-only."
                                    : "Public read-only links are only available on paid plans."}
                            </p>
                        </div>
                        <Switch
                            id="public-link-switch"
                            checked={!!shareToken}
                            disabled={isUpdatingShare}
                            aria-label={canShare ? "Toggle public link" : "Public link (paid feature)"}
                            onCheckedChange={handleToggleSharing}
                        />
                    </div>

                    {shareAction === "toggle" && (
                        <p className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Loader2 className="size-3.5 animate-spin text-primary" />
                            {shareToken ? "Disabling public link…" : "Generating public link…"}
                        </p>
                    )}

                    {shareError && (
                        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                            {shareError}
                        </p>
                    )}

                    {shareToken && (
                        <div className="flex items-center gap-2">
                            <Input
                                value={shareUrl}
                                readOnly
                                aria-label="Public share link"
                                className="font-mono text-xs"
                                onFocus={e => e.currentTarget.select()}
                            />
                            <Button
                                type="button"
                                variant="secondary"
                                size="icon"
                                onClick={handleCopyLink}
                                title="Copy link"
                                aria-label="Copy link"
                            >
                                {copied ? <Check className="size-4 text-primary" /> : <Copy className="size-4" />}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={handleResetToken}
                                disabled={isUpdatingShare}
                                title="Reset link"
                                aria-label="Reset link"
                            >
                                {shareAction === "reset" ? (
                                    <Loader2 className="size-4 animate-spin" />
                                ) : (
                                    <RefreshCw className="size-4" />
                                )}
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                size="icon"
                                title="Open shared link"
                                aria-label="Open shared link"
                            >
                                <a href={sharePath} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="size-4" />
                                </a>
                            </Button>
                        </div>
                    )}
                </div>

                <Separator />

                {/* Export as PDF */}
                <div className="space-y-3">
                    <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-sm font-medium">
                            Export as PDF
                            {!canExportPdf && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium text-primary">
                                    <Lock className="size-2.5" aria-hidden="true" />
                                    Paid only
                                </span>
                            )}
                        </div>
                        {!canExportPdf && (
                            <p className="text-xs text-muted-foreground">
                                PDF downloads are only available on paid plans.
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                        <Button
                            type="button"
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 p-3 text-left"
                            disabled={canExportPdf && (!docEditor || exporting !== null)}
                            onClick={handleExportDoc}
                        >
                            <span className="flex w-full items-center justify-between gap-2 text-xs font-medium">
                                <span className="flex items-center gap-1.5">
                                    {exporting === "doc" ? (
                                        <Loader2 className="size-3.5 animate-spin text-primary" />
                                    ) : (
                                        <FileText className="size-3.5 text-primary" />
                                    )}
                                    Document
                                </span>
                                {!canExportPdf && <Lock className="size-3 text-primary" />}
                            </span>
                            <span className="text-[11px] font-normal text-muted-foreground">
                                {!canExportPdf
                                    ? "Paid plans only"
                                    : docEditor
                                      ? "Export live doc"
                                      : "Open doc panel"}
                            </span>
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            className="h-auto flex-col items-start gap-1 p-3 text-left"
                            disabled={canExportPdf && (!canvasEditor || exporting !== null)}
                            onClick={handleExportCanvas}
                        >
                            <span className="flex w-full items-center justify-between gap-2 text-xs font-medium">
                                <span className="flex items-center gap-1.5">
                                    {exporting === "canvas" ? (
                                        <Loader2 className="size-3.5 animate-spin text-primary" />
                                    ) : (
                                        <PenTool className="size-3.5 text-primary" />
                                    )}
                                    Canvas
                                </span>
                                {!canExportPdf && <Lock className="size-3 text-primary" />}
                            </span>
                            <span className="text-[11px] font-normal text-muted-foreground">
                                {!canExportPdf
                                    ? "Paid plans only"
                                    : canvasEditor
                                      ? "2× PNG page"
                                      : "Open canvas panel"}
                            </span>
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
