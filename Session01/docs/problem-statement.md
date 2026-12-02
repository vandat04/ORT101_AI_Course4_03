# Problem Statement – <Team Name>

> One page maximum. Due end of Session 1 (M0). Commit as `docs/problem-statement.md`.

## Team
| Name | Student ID | Starting role |
|------|-----------|---------------|
| <Member 1> | <ID 1> | Product/Spec owner |
| <Member 2> | <ID 2> | Tech lead |
| <Member 3> | <ID 3> | QA/Test lead |
| <Member 4> | <ID 4> | Security & DevOps lead |
| <Member 5> | <ID 5> | Reviewer (5th member) |

## 1. Who is the user?
University project teams (4–5 students per group) working on multi-week software courses who need a lightweight way to track tasks without complex enterprise tools.

## 2. What is their pain?
Today, student teams coordinate tasks across messy group chats (Zalo/Messenger) and scattered spreadsheets. Tasks get lost in chat history, nobody knows who owns what or what is currently in progress, and status updates before weekly demos take unnecessary time.

## 3. Proposed solution
A lightweight **Team Board** web application where a small team can create tasks (with title, optional assignee, and due/created date), move cards across *To do*, *Doing*, and *Done* columns, and keep everyone aligned in a single shared view without heavy setup.

## 4. Why now / why us?
As students taking this course ourselves, we experience this coordination friction every week. The core workflow is focused enough to build, test, secure, and ship iteratively over 9 weeks, and can expand into EXE101 if we add team workspaces and notifications.

## 5. First guess at the main user flow
1. Open the team board (or join via team link).
2. Add a task with a title and optional assignee into **To do**.
3. Move the task to **Doing** when starting work.
4. Move the task to **Done** when completed.
5. Filter or review remaining tasks before the weekly check-in.

## 6. Risks and open questions
- **Scope creep:** Adding authentication, real-time sync, and notifications too early could delay the core board.
- **Data persistence:** Moving from `localStorage` to a backend database will require schema design and API validation.
- **Open question:** Do student teams prefer a shared board link without login first, or per-user accounts from day one?
