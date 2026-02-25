import { useEffect, useRef } from 'react';
import type { StockSheet, CutRequirement } from '../backend';
import { packRectangles, getColorForIndex, type PlacedRect } from '../utils/binPacking';

interface CuttingDiagramProps {
    stockSheet: StockSheet;
    cutRequirements: CutRequirement[];
    width?: number;
    height?: number;
}

interface LegendItem {
    label: string;
    color: string;
}

export function CuttingDiagram({ stockSheet, cutRequirements, width = 700, height = 450 }: CuttingDiagramProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const sheetW = stockSheet.widthMm;
    const sheetH = stockSheet.heightMm;

    // Scale to fit canvas with padding
    const padding = 32;
    const availW = width - padding * 2;
    const availH = height - padding * 2;
    const scaleX = availW / sheetW;
    const scaleY = availH / sheetH;
    const scale = Math.min(scaleX, scaleY);

    const drawW = sheetW * scale;
    const drawH = sheetH * scale;
    const offsetX = padding + (availW - drawW) / 2;
    const offsetY = padding + (availH - drawH) / 2;

    // Build rects for packing
    const rectsForPacking = cutRequirements.map((cr, i) => ({
        width: cr.requiredWidthMm * scale,
        height: cr.requiredHeightMm * scale,
        quantity: Number(cr.quantity),
        label: cr.name,
        color: getColorForIndex(i),
    }));

    const placed = packRectangles(drawW, drawH, rectsForPacking);

    // Build legend items (unique per cut requirement)
    const legendItems: LegendItem[] = cutRequirements.map((cr, i) => ({
        label: cr.name,
        color: getColorForIndex(i),
    }));

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas resolution for crisp rendering
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.scale(dpr, dpr);

        // Clear
        ctx.clearRect(0, 0, width, height);

        // Background
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, width, height);

        // Draw sheet background (wasted area)
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.fillRect(offsetX, offsetY, drawW, drawH);
        ctx.strokeRect(offsetX, offsetY, drawW, drawH);

        // Draw hatching for wasted area
        ctx.save();
        ctx.beginPath();
        ctx.rect(offsetX, offsetY, drawW, drawH);
        ctx.clip();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.8;
        const hatchSpacing = 12;
        for (let i = -drawH; i < drawW + drawH; i += hatchSpacing) {
            ctx.beginPath();
            ctx.moveTo(offsetX + i, offsetY);
            ctx.lineTo(offsetX + i + drawH, offsetY + drawH);
            ctx.stroke();
        }
        ctx.restore();

        // Draw placed cut pieces
        for (const p of placed) {
            const px = offsetX + p.x;
            const py = offsetY + p.y;

            // Fill
            ctx.fillStyle = p.color + 'cc'; // slight transparency
            ctx.fillRect(px, py, p.width, p.height);

            // Border
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px, py, p.width, p.height);

            // Label (only if piece is large enough)
            if (p.width > 24 && p.height > 14) {
                ctx.fillStyle = '#ffffff';
                ctx.font = `bold ${Math.min(11, p.height * 0.35)}px Inter, sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const maxTextWidth = p.width - 6;
                let label = p.label;
                // Truncate if needed
                while (ctx.measureText(label).width > maxTextWidth && label.length > 1) {
                    label = label.slice(0, -1);
                }
                if (label !== p.label) label += '…';
                ctx.fillText(label, px + p.width / 2, py + p.height / 2);
            }
        }

        // Sheet border overlay
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2;
        ctx.strokeRect(offsetX, offsetY, drawW, drawH);

        // Dimension labels
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(`${sheetW} mm`, offsetX + drawW / 2, offsetY + drawH + 6);

        ctx.save();
        ctx.translate(offsetX - 8, offsetY + drawH / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${sheetH} mm`, 0, 0);
        ctx.restore();

    }, [stockSheet, cutRequirements, width, height, placed, drawW, drawH, offsetX, offsetY, sheetW, sheetH]);

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-lg overflow-hidden border border-border">
                <canvas ref={canvasRef} style={{ display: 'block', width: '100%' }} />
            </div>

            {legendItems.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    <span className="text-xs text-muted-foreground mr-1 self-center">Legenda:</span>
                    {legendItems.map((item, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-xs bg-muted/50 rounded px-2 py-1">
                            <span
                                className="inline-block w-3 h-3 rounded-sm flex-shrink-0"
                                style={{ backgroundColor: item.color }}
                            />
                            <span className="text-foreground font-medium">{item.label}</span>
                        </div>
                    ))}
                    <div className="flex items-center gap-1.5 text-xs bg-muted/50 rounded px-2 py-1">
                        <span className="inline-block w-3 h-3 rounded-sm flex-shrink-0 bg-slate-700 border border-slate-500" />
                        <span className="text-muted-foreground">Sisa / Waste</span>
                    </div>
                </div>
            )}
        </div>
    );
}
