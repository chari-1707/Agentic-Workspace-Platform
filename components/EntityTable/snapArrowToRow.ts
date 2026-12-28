import type { Editor, TLArrowBinding } from "tldraw";
import {
    HEADER_HEIGHT,
    ROW_HEIGHT,
    getTableHeight,
    rowAnchorY,
    type EntityTableShape,
} from "./EntityTableShapeUtil";

const EPSILON = 0.001;

// Snaps an arrow binding targeting an entity-table shape to the vertical center
// of the nearest column row, pinned to either the left (x=0) or right (x=1) edge.
export function snapArrowBindingToRow(editor: Editor, binding: TLArrowBinding) {
    const target = editor.getShape(binding.toId);
    if (!target || target.type !== "entity-table") return;

    const table = target as EntityTableShape;
    const rowCount = table.props.rows.length;
    if (rowCount === 0) return;

    const h = getTableHeight(rowCount);
    const currentAnchor = binding.props.normalizedAnchor;
    const anchorY = currentAnchor.y * h;

    const rawIndex = Math.floor((anchorY - HEADER_HEIGHT) / ROW_HEIGHT);
    const rowIndex = Math.max(0, Math.min(rowCount - 1, rawIndex));

    const snappedX = currentAnchor.x <= 0.5 ? 0 : 1;
    const snappedY = rowAnchorY(rowIndex, rowCount);

    if (
        binding.props.isPrecise &&
        !binding.props.isExact &&
        Math.abs(currentAnchor.x - snappedX) < EPSILON &&
        Math.abs(currentAnchor.y - snappedY) < EPSILON
    ) {
        return;
    }

    editor.updateBinding<TLArrowBinding>({
        id: binding.id,
        type: "arrow",
        props: {
            normalizedAnchor: { x: snappedX, y: snappedY },
            isPrecise: true,
            isExact: false,
        },
    });
}
