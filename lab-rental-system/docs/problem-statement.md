# Problem Statement – SciLab Rent (Team 03)

## Team
| Name | Student ID | Starting role |
|------|-----------|---------------|
| Truong Van Dat | SE180245 | Tech lead & Full-stack Developer |
| Le Thi Mai Anh | SE180312 | Product / Spec owner |
| Pham Hoang Nam | EE180119 | QA / Test lead |
| Tran Quoc Bao | BT180088 | Security & DevOps lead |

## 1. Who is the user?
University undergraduate students, lab researchers, and laboratory administrators managing shared scientific instruments (microscopes, oscilloscopes, spectrophotometers, centrifuges, and balances) across campus teaching labs.

## 2. What is their pain?
Today, equipment borrowing relies on paper logbooks or scattered spreadsheets at each lab room. Students cannot see real-time availability before walking to the lab, administrators manually track overdue returns, and damaged or missing accessories are often discovered weeks later without accountability.

## 3. Proposed solution
**SciLab Rent** is a web-based Laboratory Equipment Rental Management System with separate **Admin** and **User** portals. Students can browse a real-time catalog, submit validated rental requests, track approval status, and upload return condition photos. Administrators can manage equipment inventory and categories, approve/reject requests, confirm handovers, inspect returns, and receive automatic overdue alerts.

## 4. Why now / why us?
University lab courses run every semester with hundreds of concurrent equipment checkouts. A clean React + TypeScript frontend backed by a Spring Boot + SQL Server + JWT REST architecture can be prototyped rapidly in 10 sessions and deployed immediately for campus lab pilots.

## 5. First guess at the main user flow
Register/Login → Browse Equipment Catalog → Submit Rental Request (validated against stock & dates) → Admin Approves & Hands Over → Student Submits Return with Condition Notes → Admin Confirms Return & Restores Stock.

## 6. Risks and open questions
- Ensuring stock quantities stay consistent between approval, handover, and return confirmation.
- Automatically detecting overdue rentals when expected return dates pass.
- Structuring the frontend API client cleanly so mock data can be swapped for Spring Boot + SQL Server endpoints without UI rewrites.
