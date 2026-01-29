# Agent Task Queue
## [PROJECT_NAME] — Task Assignments

**Last Updated:** [TIMESTAMP]

---

## Queue Protocol

1. **Orchestrator** adds tasks with status `PENDING`
2. **Worker** claims by changing to `CLAIMED` + agent ID
3. **Worker** changes to `IN_PROGRESS` when starting
4. **Worker** changes to `DONE` when complete
5. **Worker** changes to `FAILED` if unable to complete

---

## Task Queue

| ID | Task | Status | Persona | Assigned | Prompt |
|----|------|--------|---------|----------|--------|

---

## Status Key

| Status | Meaning |
|--------|---------|
| PENDING | Available for any worker |
| CLAIMED | Worker has reserved this task |
| IN_PROGRESS | Worker is actively executing |
| DONE | Task completed successfully |
| FAILED | Task could not be completed |

---

## Notes

- Workers should poll this file for PENDING tasks
- Only claim tasks matching your persona (or ask orchestrator)
- Update `agent-log.md` with detailed progress
