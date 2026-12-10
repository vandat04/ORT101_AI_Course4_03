# UI Exploration & MVP Checkpoint – Lab 06 (M2)

## Design Options Explored
1. **Option A (Selected): Scientific Navy & Light Blue Split Shell**
   - Admin Portal: Fixed left sidebar (`#0f2942`), sticky top bar with notification badge, KPI stat cards, CSS/SVG usage charts, and paginated data tables.
   - User Portal: Clean top navigation bar, card-based Equipment Catalog with inline SVG instrument illustrations, and tabbed My Rentals view.
2. **Option B (Rejected): Single Unified Top-Nav Layout**
   - Rejected because Admin has 12 operational pages that benefit from persistent left-sidebar navigation.

## Responsive & Accessibility Checklist
- [x] Mobile sidebar drawer toggle (`< 960px`) and single-column form grid (`< 640px`).
- [x] Semantic `<nav aria-label>`, `<div role="dialog" aria-modal="true">`, `<div role="alert">` for errors and toasts.
- [x] High-contrast Navy (`#0f2942`) on White (`#ffffff`) and semantic status badges.
