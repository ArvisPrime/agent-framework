# Workflow: Run Phase
## Execute a Single Phase with Parallel Agents

---

## Prerequisites

- [ ] `.agent-framework.json` exists (run `init` first)
- [ ] `implementation-plan.md` is complete
- [ ] Previous phase is ✅ complete (check agent-log.md)

---

## Steps

1. **Check current status**
   ```bash
   agent-framework status
   ```
   
   Verify previous phase tasks show ✅

2. **Run the phase**
   ```bash
   agent-framework run --phase=2 --workers=4
   ```
   
   This will:
   - Extract tasks for Phase 2
   - Generate prompts for each task
   - Add tasks to agent-queue.md

3. **Spawn worker agents**
   For each task in the queue:
   - Open a new terminal/agent session
   - Paste the generated prompt
   - Let the agent execute

4. **Monitor progress**
   Watch agent-log.md for status updates:
   ```bash
   # In a separate terminal
   watch -n 5 "cat 'Agent instructions/agent-log.md' | grep -E '⬜|🔄|✅|⚠️'"
   ```
   
   Or use the status command:
   ```bash
   agent-framework status
   ```

5. **Handle blockers**
   If any agent reports ⚠️ Blocked:
   - Check the Blockers section in agent-log.md
   - Resolve or reassign

6. **Verify completion**
   When all tasks show ✅:
   ```bash
   agent-framework verify
   ```

7. **Advance to next phase**
   If verification passes, proceed:
   ```bash
   agent-framework run --phase=3 --workers=4
   ```

---

## Tips

- **Optimal workers:** 4-5 for most phases (avoid file conflicts)
- **Sequencing:** If tasks have dependencies, spawn dependent tasks first
- **Conflicts:** If two tasks edit same file, complete one before spawning the other
