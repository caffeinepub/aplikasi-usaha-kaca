export interface Rect {
    width: number;
    height: number;
    quantity: number;
    label: string;
    color: string;
}

export interface PlacedRect {
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
    color: string;
    index: number;
}

/**
 * Simple shelf-based bin packing algorithm.
 * Places rectangles left-to-right, top-to-bottom in shelves.
 */
export function packRectangles(
    containerWidth: number,
    containerHeight: number,
    rects: Rect[]
): PlacedRect[] {
    const placed: PlacedRect[] = [];
    let currentX = 0;
    let currentY = 0;
    let shelfHeight = 0;
    let globalIndex = 0;

    const padding = 2; // small gap between pieces

    for (const rect of rects) {
        for (let q = 0; q < rect.quantity; q++) {
            const w = rect.width;
            const h = rect.height;

            // Check if piece fits in current shelf
            if (currentX + w > containerWidth) {
                // Move to next shelf
                currentX = 0;
                currentY += shelfHeight + padding;
                shelfHeight = 0;
            }

            // Check if piece fits vertically
            if (currentY + h > containerHeight) {
                // No more space — still record it as overflow (won't be drawn)
                break;
            }

            placed.push({
                x: currentX,
                y: currentY,
                width: w,
                height: h,
                label: rect.label,
                color: rect.color,
                index: globalIndex++,
            });

            currentX += w + padding;
            shelfHeight = Math.max(shelfHeight, h);
        }
    }

    return placed;
}

// Distinct colors for cut pieces (canvas-safe literal values)
export const PIECE_COLORS = [
    '#3b82f6', // blue
    '#10b981', // emerald
    '#f59e0b', // amber
    '#8b5cf6', // violet
    '#ef4444', // red
    '#06b6d4', // cyan
    '#f97316', // orange
    '#84cc16', // lime
    '#ec4899', // pink
    '#14b8a6', // teal
    '#6366f1', // indigo
    '#a855f7', // purple
];

export function getColorForIndex(index: number): string {
    return PIECE_COLORS[index % PIECE_COLORS.length];
}
