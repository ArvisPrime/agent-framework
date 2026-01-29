---
name: agent-framework
description: Multi-agent orchestration framework for AI-assisted development
---

# Agent Framework Skill

This skill provides commands for orchestrating multiple AI agents on software development projects.

---

## Commands

### `/af-init`
Initialize the agent framework in the current project.

1. Create `Agent instructions` directory if not exists
2. Copy templates: Instructions.md, agent-log.md, agent-queue.md, implementation-plan.md, prd.md
3. Create `.agent-framework.json` config file
4. Report completion

### `/af-plan`
Generate an implementation plan from a PRD.

1. Read `Agent instructions/prd.md`
2. Break down into 3-5 phases
3. Create atomic tasks (1-2 hours each)
4. Write to `Agent instructions/implementation-plan.md`
5. Request user review

### `/af-run`
Execute a phase with parallel agents.

Usage: `/af-run --phase=2 --workers=4`

1. Parse implementation-plan.md for Phase N tasks
2. Generate prompts for each task
3. Output prompts for user to spawn in separate terminals
4. Monitor agent-log.md for completion

### `/af-spawn`
Spawn a single agent with a specific persona.

Usage: `/af-spawn --persona=designer`

1. Load persona template
2. Generate prompt with current project context
3. Output ready-to-copy prompt

### `/af-verify`
Run verification after a phase.

1. Run `npm run build`
2. Run `npm run lint`
3. Check agent-log.md for ✅ completions
4. Update scorecard
5. Report results

### `/af-status`
Show current progress.

1. Read agent-log.md
2. Count ⬜ / 🔄 / ✅ / ⚠️ statuses
3. Display summary

---

## Personas

| Name | Triggers | File |
|------|----------|------|
| supervisor | coordinate, verify | personas/supervisor.md |
| product-manager | prd, requirements | personas/product-manager.md |
| developer-backend | api, database | personas/developer-backend.md |
| developer-frontend | component, style | personas/developer-frontend.md |
| designer | copy, ux, polish | personas/designer.md |
| security | auth, owasp | personas/security.md |
| qa | test, lint, build | personas/qa.md |

---

## Configuration

The framework reads `.agent-framework.json` from project root:

```json
{
  "projectName": "My Project",
  "instructionsPath": "./Agent instructions/Instructions.md",
  "logPath": "./Agent instructions/agent-log.md",
  "planPath": "./Agent instructions/implementation-plan.md",
  "maxWorkers": 5,
  "verifyCommand": "npm run build && npm run lint"
}
```
