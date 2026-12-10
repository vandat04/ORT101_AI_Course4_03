# Security Report – SciLab Rent (Session 7)

## 1. Scans Run
| Tool | Command | Scope | # Findings |
|------|---------|-------|-----------|
| oxlint | `npm run lint` | `src/` | 0 errors |
| npm audit | `npm audit` | `package-lock.json` | 0 vulnerabilities |
| Manual / Agent Security Review | OWASP Top 10 checklist | Auth, File Upload, Input Sanitization, RBAC | 3 fixed |

## 2. Findings Overview
- Categories reviewed: XSS / HTML injection, client-side RBAC bypass, unrestricted file upload, hardcoded production secrets.
- No third-party dependency vulnerabilities reported by `npm audit`.

## 3. Fixes Applied (3)
### Fix 1 – Text Input Sanitization
- **File**: `src/utils/validation.ts` (`sanitizeText`)
- **Risk**: Stored XSS if user-supplied purpose, rejection reason, or equipment description contains HTML tags when integrated with backend.
- **Fix**: Stripped `<` and `>` and trimmed all user-submitted strings before persisting in `AuthContext` and `LabContext`.

### Fix 2 – Image Upload Type & Size Validation
- **File**: `src/utils/validation.ts` (`validateImageFile`)
- **Risk**: Uploading oversized files or non-image executables/SVGs into `FileReader` data URLs.
- **Fix**: Restricted uploads to `image/jpeg`, `image/png`, `image/webp` and enforced `MAX_IMAGE_SIZE_BYTES = 2 MB`.

### Fix 3 – Role-Based Action Guards
- **File**: `src/context/LabContext.tsx` & `src/components/ProtectedRoute.tsx`
- **Risk**: Broken access control if a `USER` triggers admin-only mutations (`addEquipment`, `approveRentalRequest`, `confirmReturn`, `toggleUserStatus`).
- **Fix**: Enforced `currentUser?.role !== 'ADMIN'` runtime guards inside every admin mutation in `LabContext.tsx` in addition to route-level `ProtectedRoute`.

## 4. Prevention
- Added Security Rules section to `CLAUDE.md`.
- Added `.github/workflows/ci.yml` running `typecheck`, `lint`, `test`, and `build` on every push/PR.
