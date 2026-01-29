# Workflow: Full Auto
## Fully Automated End-to-End Execution

---

## Overview

This workflow executes the entire project from Phase 1 to completion with minimal human intervention.

**Note:** This is an advanced workflow. For first-time use, consider running phases manually with `run-phase.md`.

---

## Prerequisites

- [ ] `.agent-framework.json` configured
- [ ] `implementation-plan.md` complete and approved
- [ ] All dependencies listed in implementation plan
- [ ] Environment variables set (check `.env.example`)

---

## Steps

### 1. Start Supervisor Agent

In your primary terminal, spawn the Supervisor:

```bash
agent-framework spawn --persona=supervisor --task="Execute all phases from 1 to 5"
```

Copy the prompt to your main agent session.

### 2. Supervisor Loop

The Supervisor will:

```
FOR each phase in 1..N:
  1. Check agent-log.md that previous phase is ✅
  2. Extract tasks from implementation-plan.md
  3. Generate prompts for each task
  4. Output prompts for user to spawn workers
  5. Wait for user to spawn workers
  6. Poll agent-log.md until all tasks ✅
  7. Run npm run build && npm run lint
  8. If pass: advance to next phase
  9. If fail: report errors, wait for fix
END FOR

Report: "All phases complete! 🎉"
```

### 3. Worker Spawning

When Supervisor outputs worker prompts:

1. Open N new terminals (one per task or group)
2. Paste the prompts
3. Let agents execute in parallel
4. Return to Supervisor terminal

### 4. Monitoring

The Supervisor polls agent-log.md every ~30 seconds.
You can also monitor manually:

```bash
agent-framework status
```

### 5. Completion

When all phases complete:
- Review the final build
- Deploy with `agent-framework spawn --persona=qa --task="Final deployment"`

---

## Troubleshooting

### Workers not updating agent-log.md
- Check if agent crashed (terminal closed unexpectedly)
- Re-spawn the worker with same prompt

### Build fails after phase
- Supervisor will pause and report the error
- Spawn a fix agent or fix manually
- Update agent-log.md with the fix
- Supervisor will detect ✅ and continue

### Circular dependency detected
- Review implementation-plan.md
- Reorder tasks to break the cycle
- Re-run the phase

---

## Time Estimates

| Project Size | Phases | Est. Time |
|--------------|--------|-----------|
| Small (MVP) | 3-4 | 4-8 hours |
| Medium | 4-5 | 8-16 hours |
| Large | 5+ | 16-32 hours |

*Assumes 4-5 parallel workers*
