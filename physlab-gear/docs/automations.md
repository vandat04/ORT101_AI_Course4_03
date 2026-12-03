# Agent Automations – PhysLab Gear

## 1. `/test-and-fix` Slash Command (`.claude/commands/test-and-fix.md`)
- **Goal:** Automates running `npm test` and fixing source bugs without modifying tests.
- **Design:** Custom slash command taking `$ARGUMENTS`.
- **How to run it:** `/test-and-fix server/tests/inventory.test.ts`
- **Before vs. after:** Reduces manual test-fix cycles from ~8 minutes to < 2 minutes.
- **Safety:** Forbids editing files in `tests/` or `e2e/` and caps retries at 3.

## 2. `code-reviewer` Subagent (`.claude/agents/code-reviewer.md`)
- **Goal:** Reviews diffs for `CLAUDE.md` rules and the inventory consistency invariant (`totalQty === availableQty + borrowedQty + damagedQty`).
- **Design:** Read-only subagent with `tools: Read, Grep, Glob, Bash`.
- **How to run it:** *"Use the code-reviewer subagent on my branch."*
- **Before vs. after:** Catches missing `$transaction` wrappers or role checks before opening a PR.
- **Safety:** `Edit` and `Write` tools are excluded.

## 3. Playwright MCP (`.mcp.json`)
- **Goal:** Enables live browser verification of borrow/return flows and equipment images.
- **Safety:** Uses official `@playwright/mcp@latest` locally only.
