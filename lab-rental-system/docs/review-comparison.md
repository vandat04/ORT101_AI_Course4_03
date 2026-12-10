# Review Comparison Report – SciLab Rent (Session 8)

## 1. Setup
- **PR Reviewed**: Feature 4 & MVP UI (`lab-rental-system`)
- **Human Reviewers**: Truong Van Dat, Le Thi Mai Anh
- **AI Reviewer**: `/review-story` + static analysis (`tsc`, `oxlint`)

## 2. Results
| # | Comment summary | Category | Found by | Valid? | Severity |
|---|-----------------|----------|----------|--------|----------|
| 1 | `isValidStudentId` regex had unnecessary escape `\-` | Readability | AI | Y | L |
| 2 | `App.tsx` unused `React` import failing `tsc -b` | Correctness | AI | Y | M |
| 3 | Test `findByRole('link', { name: /Catalog/i })` matched both nav link and CTA button | Tests | Both | Y | M |
| 4 | Confirm modal needed when cancelling a pending rental request | UX | Human | Y | M |
| 5 | Damaged/missing quantity inputs in `AdminReturnsPage` must be clamped to `rental.quantity` | Correctness | Human | Y | H |

## 3. Summary Numbers
- Human comments: 3 (valid: 3) | AI comments: 3 (valid: 3) | Overlap: 1

## 4. Heuristics for Trusting AI Review
- Always verify AI review claims by running `npm run typecheck` and `npm test`.
- Humans are stronger at UX flow & domain edge cases (e.g., damaged vs missing stock restoration); AI excels at spotting unused imports, regex lint rules, and missing boundary checks.
