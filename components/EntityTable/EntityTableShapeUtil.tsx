"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { Check, Plus, Table2, Trash2 } from "lucide-react";
import {
    BaseBoxShapeUtil,
    HTMLContainer,
    Rectangle2d,
    T,
    atom,
    resizeBox,
    useEditor,
    useIsEditing,
    useValue,
    type RecordProps,
    type TLBaseShape,
    type TLResizeInfo,
    type TLShapeId,
} from "tldraw";

export interface EntityRow {
    id: string;
    name: string;
    dataType: string;
    isPK: boolean;
    isFK: boolean;
}

export type EntityTableShapeProps = {
    w: number;
    h: number;
    tableName: string;
    rows: EntityRow[];
};

declare module "tldraw" {
    export interface TLGlobalShapePropsMap {
        "entity-table": EntityTableShapeProps;
    }
}

export type EntityTableShape = TLBaseShape<"entity-table", EntityTableShapeProps>;

export const HEADER_HEIGHT = 40;
export const ROW_HEIGHT = 32;
export const MIN_TABLE_WIDTH = 220;
export const TABLE_WIDTH = 280;

export function getTableHeight(rowCount: number) {
    return HEADER_HEIGHT + Math.max(rowCount, 1) * ROW_HEIGHT;
}

export function newRow(row?: Partial<EntityRow>): EntityRow {
    return {
        id: crypto.randomUUID(),
        name: "",
        dataType: "text",
        isPK: false,
        isFK: false,
        ...row,
    };
}

export function rowAnchorY(rowIndex: number, rowCount: number) {
    return (HEADER_HEIGHT + (rowIndex + 0.5) * ROW_HEIGHT) / getTableHeight(rowCount);
}

export function createStarterRows(): EntityRow[] {
    return [
        newRow({ name: "id", dataType: "uuid", isPK: true }),
        newRow({ name: "created_at", dataType: "timestamptz" }),
    ];
}

const entityTableRowValidator = T.object({
    id: T.string,
    name: T.string,
    dataType: T.string,
    isPK: T.boolean,
    isFK: T.boolean,
});

export const entityTableShapeProps: RecordProps<EntityTableShape> = {
    w: T.number,
    h: T.number,
    tableName: T.string,
    rows: T.arrayOf(entityTableRowValidator),
};

// Tracks which part of an entity-table is active during edit mode:
// rowId === null means header/table editing (rename table + add rows).
const editTargetAtom = atom<{ shapeId: TLShapeId; rowId: string | null } | null>("entityTableEditTarget", null);

function stopCanvasEvent(e: PointerEvent | KeyboardEvent) {
    e.stopPropagation();
}

export class EntityTableShapeUtil extends BaseBoxShapeUtil<EntityTableShape> {
    static override type = "entity-table" as const;
    static override props = entityTableShapeProps;

    override canEdit() {
        return true;
    }

    override canBind() {
        return true;
    }

    override canResize() {
        return true;
    }

    override isAspectRatioLocked() {
        return false;
    }

    override getDefaultProps(): EntityTableShapeProps {
        const rows = createStarterRows();
        return {
            w: TABLE_WIDTH,
            h: getTableHeight(rows.length),
            tableName: "new_table",
            rows,
        };
    }

    override getGeometry(shape: EntityTableShape) {
        return new Rectangle2d({
            width: shape.props.w,
            height: getTableHeight(shape.props.rows.length),
            isFilled: true,
        });
    }

    override getIndicatorPath(shape: EntityTableShape) {
        const path = new Path2D();
        path.rect(0, 0, shape.props.w, getTableHeight(shape.props.rows.length));
        return path;
    }

    override onBeforeCreate(next: EntityTableShape) {
        const expectedH = getTableHeight(next.props.rows.length);
        if (next.props.h === expectedH) return;
        return { ...next, props: { ...next.props, h: expectedH } };
    }

    override onBeforeUpdate(_prev: EntityTableShape, next: EntityTableShape) {
        const expectedH = getTableHeight(next.props.rows.length);
        if (next.props.h === expectedH) return;
        return { ...next, props: { ...next.props, h: expectedH } };
    }

    override onResize(shape: EntityTableShape, info: TLResizeInfo<EntityTableShape>) {
        const resized = resizeBox(shape, info);
        const nextW = Math.max(MIN_TABLE_WIDTH, resized.props.w);
        const dx = info.handle.includes("left") ? resized.props.w - nextW : 0;

        return {
            x: resized.x + dx,
            y: shape.y,
            props: {
                w: nextW,
                h: getTableHeight(shape.props.rows.length),
            },
        };
    }

    override onDoubleClick(shape: EntityTableShape) {
        const pagePoint = this.editor.inputs.getCurrentPagePoint();
        const local = this.editor.getPointInShapeSpace(shape, pagePoint);
        const h = getTableHeight(shape.props.rows.length);

        let rowId: string | null = null;
        if (local.y >= HEADER_HEIGHT && local.y < h) {
            const index = Math.floor((local.y - HEADER_HEIGHT) / ROW_HEIGHT);
            rowId = shape.props.rows[index]?.id ?? null;
        }

        editTargetAtom.set({ shapeId: shape.id, rowId });
        return undefined;
    }

    override onEditEnd(shape: EntityTableShape) {
        const target = editTargetAtom.get();
        if (target?.shapeId === shape.id) {
            editTargetAtom.set(null);
        }

        const trimmed = shape.props.tableName.trim();
        if (!trimmed) {
            this.editor.updateShape<EntityTableShape>({
                id: shape.id,
                type: "entity-table",
                props: { tableName: "untitled" },
            });
        }
    }

    override component(shape: EntityTableShape) {
        return <EntityTableComponent shape={shape} />;
    }
}

function EntityTableComponent({ shape }: { shape: EntityTableShape }) {
    const editor = useEditor();
    const isEditing = useIsEditing(shape.id);
    const editTarget = useValue("entityTableEditTarget", () => editTargetAtom.get(), []);
    const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);

    const activeRowId = isEditing && editTarget?.shapeId === shape.id ? editTarget.rowId : null;
    const isEditingHeader = isEditing && activeRowId === null;
    const totalHeight = getTableHeight(shape.props.rows.length);

    const updateTableName = (tableName: string) => {
        editor.updateShape<EntityTableShape>({
            id: shape.id,
            type: "entity-table",
            props: { tableName },
        });
    };

    const updateRow = (rowId: string, patch: Partial<Omit<EntityRow, "id">>) => {
        const nextRows = shape.props.rows.map((row) => (row.id === rowId ? { ...row, ...patch } : row));
        editor.updateShape<EntityTableShape>({
            id: shape.id,
            type: "entity-table",
            props: { rows: nextRows },
        });
    };

    const addRow = () => {
        const addedRow = newRow({ name: "column" });
        const nextRows = [...shape.props.rows, addedRow];
        editor.updateShape<EntityTableShape>({
            id: shape.id,
            type: "entity-table",
            props: {
                rows: nextRows,
                h: getTableHeight(nextRows.length),
            },
        });
        editTargetAtom.set({ shapeId: shape.id, rowId: addedRow.id });
    };

    const deleteRow = (rowId: string) => {
        const nextRows = shape.props.rows.filter((row) => row.id !== rowId);
        editor.updateShape<EntityTableShape>({
            id: shape.id,
            type: "entity-table",
            props: {
                rows: nextRows,
                h: getTableHeight(nextRows.length),
            },
        });
        editTargetAtom.set({ shapeId: shape.id, rowId: null });
    };

    const closeEdit = () => {
        editTargetAtom.set(null);
        editor.setEditingShape(null);
    };

    const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>, onEnter: () => void) => {
        e.stopPropagation();
        if (e.key === "Enter") {
            e.preventDefault();
            onEnter();
        } else if (e.key === "Escape") {
            e.preventDefault();
            closeEdit();
        }
    };

    return (
        <HTMLContainer
            id={shape.id}
            style={{
                width: shape.props.w,
                height: totalHeight,
                pointerEvents: isEditing ? "all" : "none",
                overflow: "visible",
            }}
        >
            <div className="relative flex h-full w-full flex-col rounded-lg border border-white/12 bg-card text-foreground shadow-lg shadow-black/45">
                {/* Header */}
                <div
                    style={{ height: HEADER_HEIGHT }}
                    className="flex shrink-0 items-center gap-2 rounded-t-[7px] border-b border-primary/30 bg-primary/20 px-3"
                    onDoubleClick={(e) => {
                        if (!isEditing) return;
                        e.stopPropagation();
                        editTargetAtom.set({ shapeId: shape.id, rowId: null });
                    }}
                >
                    <Table2 className="size-3.5 shrink-0 text-primary" />
                    {isEditingHeader ? (
                        <input
                            type="text"
                            value={shape.props.tableName}
                            autoFocus
                            onFocus={(e) => e.currentTarget.select()}
                            onPointerDown={stopCanvasEvent}
                            onChange={(e) => updateTableName(e.target.value)}
                            onKeyDown={(e) => handleInputKeyDown(e, closeEdit)}
                            className="h-6 min-w-0 flex-1 rounded border border-primary/50 bg-background/80 px-1.5 font-mono text-xs font-semibold text-foreground outline-none focus:border-primary"
                            aria-label="Table name"
                        />
                    ) : (
                        <span className="truncate font-mono text-xs font-semibold tracking-tight text-accent-foreground">
                            {shape.props.tableName || "untitled"}
                        </span>
                    )}
                </div>

                {/* Rows */}
                <div className="flex flex-1 flex-col">
                    {shape.props.rows.length === 0 ? (
                        <div
                            style={{ height: ROW_HEIGHT }}
                            className="flex items-center px-3 text-[11px] text-muted-foreground italic"
                        >
                            No columns yet
                        </div>
                    ) : (
                        shape.props.rows.map((row, index) => {
                            const isRowEditing = activeRowId === row.id;
                            const isLast = index === shape.props.rows.length - 1;
                            const isHovered = hoveredRowId === row.id;

                            return (
                                <div
                                    key={row.id}
                                    style={{ height: ROW_HEIGHT }}
                                    onMouseEnter={() => setHoveredRowId(row.id)}
                                    onMouseLeave={() => setHoveredRowId((prev) => (prev === row.id ? null : prev))}
                                    onDoubleClick={(e) => {
                                        if (!isEditing) return;
                                        e.stopPropagation();
                                        editTargetAtom.set({ shapeId: shape.id, rowId: row.id });
                                    }}
                                    className={[
                                        "group relative flex shrink-0 items-center justify-between gap-2 px-3",
                                        !isLast ? "border-b border-white/6" : "rounded-b-[7px]",
                                        isRowEditing ? "bg-accent/45" : isHovered && isEditing ? "bg-white/4" : "",
                                    ].join(" ")}
                                >
                                    {/* Subtle connection indicators on left/right edges while editing or hovering */}
                                    <span
                                        aria-hidden="true"
                                        className={[
                                            "absolute top-1/2 -left-1 size-2 -translate-y-1/2 rounded-full border border-primary/70 bg-card transition-opacity",
                                            isEditing || isHovered ? "opacity-80" : "opacity-0",
                                        ].join(" ")}
                                    />
                                    <span
                                        aria-hidden="true"
                                        className={[
                                            "absolute top-1/2 -right-1 size-2 -translate-y-1/2 rounded-full border border-primary/70 bg-card transition-opacity",
                                            isEditing || isHovered ? "opacity-80" : "opacity-0",
                                        ].join(" ")}
                                    />

                                    {isRowEditing ? (
                                        <>
                                            <div className="flex min-w-0 flex-1 items-center gap-1.5">
                                                <input
                                                    type="text"
                                                    value={row.name}
                                                    autoFocus
                                                    onFocus={(e) => e.currentTarget.select()}
                                                    onPointerDown={stopCanvasEvent}
                                                    onChange={(e) => updateRow(row.id, { name: e.target.value })}
                                                    onKeyDown={(e) =>
                                                        handleInputKeyDown(e, () =>
                                                            editTargetAtom.set({ shapeId: shape.id, rowId: null }),
                                                        )
                                                    }
                                                    className="h-5 min-w-0 flex-1 rounded border border-primary/50 bg-background/90 px-1.5 text-[11px] font-medium text-foreground outline-none focus:border-primary"
                                                    aria-label="Column name"
                                                    placeholder="column"
                                                />
                                                <input
                                                    type="text"
                                                    value={row.dataType}
                                                    onPointerDown={stopCanvasEvent}
                                                    onChange={(e) => updateRow(row.id, { dataType: e.target.value })}
                                                    onKeyDown={(e) =>
                                                        handleInputKeyDown(e, () =>
                                                            editTargetAtom.set({ shapeId: shape.id, rowId: null }),
                                                        )
                                                    }
                                                    className="h-5 w-20 shrink-0 rounded border border-white/15 bg-background/90 px-1.5 font-mono text-[10px] text-muted-foreground outline-none focus:border-primary focus:text-foreground"
                                                    aria-label="Column data type"
                                                    placeholder="type"
                                                />
                                            </div>

                                            {/* Floating row actions bar: PK, FK, Delete, Done */}
                                            <div
                                                onPointerDown={stopCanvasEvent}
                                                onKeyDown={stopCanvasEvent}
                                                className="absolute top-full right-0 z-30 mt-1 flex items-center gap-1 rounded-md border border-white/12 bg-popover p-1 shadow-xl shadow-black/50"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => updateRow(row.id, { isPK: !row.isPK })}
                                                    className={[
                                                        "rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors",
                                                        row.isPK
                                                            ? "border border-primary/50 bg-primary/20 text-primary"
                                                            : "border border-transparent text-muted-foreground hover:bg-white/6 hover:text-foreground",
                                                    ].join(" ")}
                                                    title="Toggle primary key"
                                                >
                                                    PK
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => updateRow(row.id, { isFK: !row.isFK })}
                                                    className={[
                                                        "rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors",
                                                        row.isFK
                                                            ? "border border-sky-400/40 bg-sky-500/20 text-sky-300"
                                                            : "border border-transparent text-muted-foreground hover:bg-white/6 hover:text-foreground",
                                                    ].join(" ")}
                                                    title="Toggle foreign key"
                                                >
                                                    FK
                                                </button>
                                                <span className="mx-0.5 h-3.5 w-px bg-white/10" aria-hidden="true" />
                                                <button
                                                    type="button"
                                                    onClick={() => deleteRow(row.id)}
                                                    className="inline-flex size-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-destructive/20 hover:text-destructive"
                                                    title="Delete row"
                                                    aria-label="Delete row"
                                                >
                                                    <Trash2 className="size-3" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => editTargetAtom.set({ shapeId: shape.id, rowId: null })}
                                                    className="inline-flex size-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-white/8 hover:text-foreground"
                                                    title="Done editing row"
                                                    aria-label="Done editing row"
                                                >
                                                    <Check className="size-3" />
                                                </button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="flex min-w-0 flex-1 items-center gap-1.5">
                                                {row.isPK && (
                                                    <span className="shrink-0 rounded border border-primary/35 bg-primary/15 px-1 py-px font-mono text-[9px] font-semibold leading-none text-primary">
                                                        PK
                                                    </span>
                                                )}
                                                {row.isFK && (
                                                    <span className="shrink-0 rounded border border-sky-400/30 bg-sky-500/15 px-1 py-px font-mono text-[9px] font-semibold leading-none text-sky-300">
                                                        FK
                                                    </span>
                                                )}
                                                <span className="truncate text-xs font-medium text-foreground/95">
                                                    {row.name || "column"}
                                                </span>
                                            </div>
                                            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                                                {row.dataType || "text"}
                                            </span>
                                        </>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Floating table edit bar when editing header/table */}
                {isEditingHeader && (
                    <div
                        onPointerDown={stopCanvasEvent}
                        onKeyDown={stopCanvasEvent}
                        className="absolute top-full right-0 left-0 z-20 mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-white/12 bg-popover p-1 shadow-xl shadow-black/50"
                    >
                        <button
                            type="button"
                            onClick={addRow}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-accent/70"
                        >
                            <Plus className="size-3.5" />
                            Add row
                        </button>
                        <span className="h-4 w-px bg-white/10" aria-hidden="true" />
                        <button
                            type="button"
                            onClick={closeEdit}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-white/8 hover:text-foreground"
                        >
                            <Check className="size-3.5" />
                            Done
                        </button>
                    </div>
                )}
            </div>
        </HTMLContainer>
    );
}
