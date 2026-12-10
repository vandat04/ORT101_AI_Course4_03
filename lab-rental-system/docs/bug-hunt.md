# Bug Hunt Notes – SciLab Rent (Session 8)

1. **Bug**: Test matched toast notification `"Welcome back, Truong Van Dat!"` before React Router finished navigating to `/user`.
   - **Root cause**: `ToastProvider` renders toast synchronously on `login()` resolution.
   - **Fix**: Updated integration test to await the destination route's `Catalog` navigation link (`findByRole('link', { name: 'Catalog' })`).
2. **Bug**: Overdue rentals were only flagged if status was manually changed.
   - **Root cause**: Static `status` field in mock data didn't reflect passage of time.
   - **Fix**: Added `computeEffectiveRentalStatus()` in `LabContext` `useMemo` so any `BORROWED` rental with `expectedReturnDate < today` is automatically surfaced as `OVERDUE`.
3. **Bug**: Return confirmation could restore more units than `totalQuantity` if `damagedQuantity` or `missingQuantity` exceeded `rental.quantity`.
   - **Fix**: Clamped `damaged` and `missing` against `rental.quantity` and capped restored `availableQuantity` at `totalQuantity`.
