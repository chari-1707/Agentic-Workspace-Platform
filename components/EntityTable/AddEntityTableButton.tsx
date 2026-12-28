"use client";

import { Table2 } from "lucide-react";
import { TldrawUiToolbarButton, createShapeId, useEditor } from "tldraw";
import {
    TABLE_WIDTH,
    createStarterRows,
    getTableHeight,
    type EntityTableShape,
} from "./EntityTableShapeUtil";

export function AddEntityTableButton() {
    const editor = useEditor();

    const handleAddTable = () => {
        const bounds = editor.getViewportPageBounds();
        const rows = createStarterRows();
        const h = getTableHeight(rows.length);
        const w = TABLE_WIDTH;
        const id = createShapeId();

        editor.markHistoryStoppingPoint("add entity table");
        editor.createShape<EntityTableShape>({
            id,
            type: "entity-table",
            x: bounds.midX - w / 2,
            y: bounds.midY - h / 2,
            props: {
                w,
                h,
                tableName: "new_table",
                rows,
            },
        });
        editor.select(id);
        editor.setCurrentTool("select");
    };

    return (
        <TldrawUiToolbarButton
            type="tool"
            title="Add table"
            tooltip="Add table"
            data-value="add-entity-table"
            data-testid="tools.add-entity-table"
            onClick={handleAddTable}
        >
            <Table2 size={18} className="shrink-0" style={{ color: "var(--primary)" }} />
        </TldrawUiToolbarButton>
    );
}
