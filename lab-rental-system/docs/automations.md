# Agent Automations – Lab 05

## 1. Custom Slash Command: `.claude/commands/review-story.md`
- **Purpose**: Standardizes acceptance-criteria verification against `docs/PRD.md` and `CLAUDE.md` before merging any story.
- **Usage**: `/review-story US-05`
- **What it checks**: PRD acceptance criteria, role guards (`ADMIN` vs `USER`), validation helpers, and `npm test` + `npm run typecheck`.

## 2. Custom Subagent: `.claude/agents/test-writer.md`
- **Purpose**: Dedicated test author that writes Vitest unit and React Testing Library integration tests in `src/__tests__/` without altering production code.
- **Used on**: Feature 4 (Equipment Return & Overdue validation) and Role-Based Routing tests.

## 3. MCP Server Configuration: `.mcp.json`
- Configured `@modelcontextprotocol/server-filesystem` scoped to the repository root for structured workspace inspection.
