"use client";

import { EntityTableShapeUtil } from "@/components/EntityTable/EntityTableShapeUtil";
import { Tldraw, type Editor, type TLComponents, type TLEditorSnapshot } from "tldraw";
import "tldraw/tldraw.css";

const shapeUtils = [EntityTableShapeUtil];

const viewerComponents: TLComponents = {
    StylePanel: null,
    PageMenu: null,
    MainMenu: null,
    Toolbar: null,
};

export function CanvasViewer({ snapshot }: { snapshot: TLEditorSnapshot | null }) {
    const handleMount = (editor: Editor) => {
        if (snapshot) {
            try {
                // Load only the persisted document portion so creator UI/session state isn't replayed.
                editor.loadSnapshot("document" in snapshot ? { document: snapshot.document } : snapshot);
            } catch (error) {
                console.error("Failed to load shared canvas snapshot:", error);
            }
        }
        editor.updateInstanceState({ isReadonly: true });

        if (editor.getCurrentPageShapeIds().size > 0) {
            requestAnimationFrame(() => {
                editor.zoomToFit({ animation: { duration: 0 } });
            });
        }
    };

    return (
        <div className="isolate h-full">
            <Tldraw
                onMount={handleMount}
                shapeUtils={shapeUtils}
                components={viewerComponents}
                colorScheme="dark"
                licenseKey={process.env.NEXT_PUBLIC_TLDRAW_LICENSE_KEY}
            />
        </div>
    );
}
