# Lab 01 Notes – From Prompt to Running App

## Pre-flight Check
- `git --version`: `git version 2.51.2.windows.1`
- `node -v`: `v22.20.0`
- `npm -v`: `10.9.3`

---

## Part A – Vague Prompt (`team-board-vague`)
Prompt given: `make me a team task board app`

- **Technologies chosen (unrequested):** Vanilla HTML, CSS, and JavaScript (`index.html`, `style.css`, `app.js`). No framework, no TypeScript, no build tool.
- **Files created:** 3 files (`index.html`, `style.css`, `app.js`).
- **What works:**
  - Displays 3 columns (*To do*, *Doing*, *Done*) with task counts.
  - Can add a task, move tasks left/right between columns, and delete tasks.
- **What doesn't / missing requirements:**
  - **No persistence:** Tasks are stored only in an in-memory JS array, so reloading the page resets all changes.
  - **Missing fields:** No `assignee` field and no `createdAt` date.
  - **No length validation:** Allows titles over 80 characters.
- **Unexpected assumptions / extra features:**
  - Added a `priority` dropdown (`low` / `medium` / `high`) and priority badges even though they were never requested.

---

## Part B – Structured Prompt (`team-board-structured`)
Prompt used the 5 rules (**Goal · Context · Constraints · Examples · Steps**).

- **Plan & Files (5 source files in `src/`):**
  1. `src/types.ts` – `Task`, `TaskStatus`, `STATUS_ORDER`, `STATUS_LABELS`, `MAX_TITLE_LENGTH = 80`.
  2. `src/storage.ts` – `loadTasks()` and `saveTasks()` with `localStorage` (`team-board-tasks-v1`) and safe JSON parsing.
  3. `src/App.tsx` – Main board UI, controlled form, validation, move/delete handlers.
  4. `src/App.css` – Plain CSS layout (no UI library).
  5. `src/main.tsx` – React 19 entry point (`createRoot`).
- **Commands to run:**
  ```bash
  cd team-board-structured
  npm install
  npm run dev
  ```
- **3 Edge Cases Handled:**
  1. **Empty / whitespace-only title:** Trimmed before checking; shows inline error `"Task title is required."` and blocks submission.
  2. **Title > 80 characters:** Live character counter (`N/80` turns red when > 80) and validation error `"Task title must be at most 80 characters."`.
  3. **Page reload / corrupted `localStorage`:** Tasks persist in `localStorage`; `loadTasks()` wraps `JSON.parse` in `try/catch` and validates each item's shape, falling back to `DEFAULT_TASKS` if corrupted.

---

## Part C – Comparison & Hallucination Check

| Question | Vague prompt (`team-board-vague`) | Structured prompt (`team-board-structured`) |
|----------|-----------------------------------|---------------------------------------------|
| **Stack chosen** | Vanilla HTML + CSS + JS | React 19 + Vite 6 + TypeScript 5 + plain CSS |
| **Files created** | 3 source files (`index.html`, `style.css`, `app.js`) | 5 source files in `src/` (+ Vite/TS config files) |
| **Requirements met (out of 5)** | 2 / 5 (3 columns + add/move tasks; missing React/TS, `localStorage`, `assignee`/`createdAt`, 80-char limit) | 5 / 5 (React+Vite+TS+localStorage, 3 columns, title<=80+assignee+createdAt, <=5 `src/` files, plain CSS) |
| **Bugs / gaps found** | Data lost on reload; no 80-char limit; no assignee or created date | None in `tsc -b && vite build` (built cleanly in 1.13s) |
| **Fixes you had to ask for** | Would need rewrite to React/TS + `localStorage` + validation | None after structured prompt |

### React Version & Deprecated API Check
- **`package.json`:** `"react": "^19.0.0"`, `"react-dom": "^19.0.0"`
- **Installed version (`npm list react`):** `react@19.3.1`, `react-dom@19.3.1`
- **APIs used in `src/`:** `createRoot` (`react-dom/client`), `StrictMode`, `useState`, `useEffect` (`react`). None of these are deprecated in React 19.
- **Wrong assumption / Hallucination example to watch for:**
  - In `team-board-vague`, the agent **assumed** a priority field (`low/medium/high`) was wanted and omitted `localStorage` persistence.
  - When asked about React versions from `package.json` alone (`^19.0.0`), an agent that guesses `"React 19.0.0 is installed"` without checking `package-lock.json` or `npm list react` would be wrong (`19.3.1` is actually installed). Similarly, claiming `ReactDOM.render` is used or valid in React 19 would be a hallucination (removed in React 19 in favor of `createRoot`).

---

## Exit Ticket (Draft)
1. **One thing the agent did that you did not ask for:** In the vague prompt (`team-board-vague`), it added task priority levels (`low`, `medium`, `high`) and a delete button without being asked.
2. **Which of the 5 prompt rules made the biggest difference:** **Constraints** (specifying React + Vite + TypeScript, `localStorage`, exact task fields, max 5 source files, and plain CSS) prevented guesswork and eliminated missing requirements.
