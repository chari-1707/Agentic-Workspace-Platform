"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PricingTable, useAuth } from "@clerk/nextjs";

type UpgradeReason = { title: string; description?: string };

const DEFAULT_REASON: UpgradeReason = {
    title: "Upgrade your plan",
    description: "Get more agent prompts, unlimited workspaces, share links and PDF export.",
};

const UpgradeDialogContext = createContext<(reason?: UpgradeReason) => void>(() => {});

// Clerk's PricingTable opens its checkout drawer/modals in portals on document.body; ignore
// outside-interaction events targeting those elements so clicking inside Clerk doesn't dismiss us.
function isClerkOrRadixOverlay(target: EventTarget | null) {
    return (
        target instanceof Element &&
        !!target.closest("[class*='cl-'], [data-clerk-component], [data-radix-popper-content-wrapper]")
    );
}

// Lets any part of the app open the pricing dialog with its own reason, e.g.
// openUpgrade({ title: "You're out of agent prompts" }) or { title: "PDF export is a paid feature" }.
export function UpgradeDialogProvider({ children }: { children: ReactNode }) {
    const [reason, setReason] = useState<UpgradeReason | null>(null);
    const { orgId } = useAuth();
    const close = () => setReason(null);

    return (
        <UpgradeDialogContext.Provider value={next => setReason(next ?? DEFAULT_REASON)}>
            {children}
            {/* modal={false} skips Radix's built-in overlay so Clerk's checkout portal stays clickable,
                so render a backdrop manually underneath the dialog content. */}
            {reason !== null && (
                <div
                    aria-hidden="true"
                    className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs"
                    onClick={close}
                />
            )}
            <Dialog open={reason !== null} modal={false} onOpenChange={open => !open && close()}>
                <DialogContent
                    className="z-[70] max-h-[90dvh] overflow-y-auto sm:max-w-5xl"
                    onPointerDownOutside={e => {
                        if (isClerkOrRadixOverlay(e.target)) e.preventDefault();
                    }}
                    onInteractOutside={e => {
                        if (isClerkOrRadixOverlay(e.target)) e.preventDefault();
                    }}
                    onFocusOutside={e => {
                        if (isClerkOrRadixOverlay(e.target)) e.preventDefault();
                    }}
                >
                    <DialogHeader className="items-center text-center">
                        <DialogTitle className="text-2xl">{reason?.title}</DialogTitle>
                        {reason?.description && <DialogDescription>{reason.description}</DialogDescription>}
                    </DialogHeader>

                    <PricingTable for={orgId ? "organization" : "user"} />
                </DialogContent>
            </Dialog>
        </UpgradeDialogContext.Provider>
    );
}

export function useUpgradeDialog() {
    return useContext(UpgradeDialogContext);
}
