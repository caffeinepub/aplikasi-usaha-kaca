# Specification

## Summary
**Goal:** Build GlassCut Pro, a glass business cutting and waste calculator app with stock management, cut requirements tracking, waste calculation, and a 2D visual cutting layout diagram.

**Planned changes:**
- Backend data model and CRUD API for glass stock sheets (label, width mm, height mm, quantity)
- Backend data model and CRUD API for cut requirements linked to stock sheets (label, width mm, height mm, quantity)
- Backend calculation function returning total raw area, used area, wasted area, and waste percentage (with over-cut flag)
- Stock Management page: form to add/edit stock sheets, table listing with edit/delete actions
- Cut Requirements panel: select a stock sheet, add/edit/delete cut requirements, show totals at bottom
- Waste Calculator results panel: displays raw area, used area, wasted area, waste percentage with color-coded badge (green < 10%, yellow 10–30%, red > 30%) and over-cut warning
- 2D visual cutting layout diagram using SVG/Canvas: renders stock sheet as rectangle, overlays colored cut rectangles with labels using a simple greedy bin-packing, hatched/gray wasted area, legend, and proportional scaling
- Sidebar navigation linking Stock Management, Cut Requirements, Calculator, and Cutting Layout sections
- Consistent cool slate/charcoal + cyan/frosted-glass accent theme with geometric typography across all pages

**User-visible outcome:** Users can manage glass stock sheets and cut requirements, view computed waste statistics with visual indicators, and see a 2D diagram showing how cut pieces are laid out on the raw glass sheet.
