# Base Agent Rules
## Applies to ALL Agents

---

**CRITICAL: Read and follow these rules before any work.**

---

## 1. Before Starting ANY Task

1. **Read** the project's `Instructions.md` for project-specific rules
2. **Read** `agent-log.md` to check:
   - Current status of tasks
   - Blockers that may affect you
   - Files marked "Available For Use"
3. **Update** `agent-log.md`:
   - Change your task status from ⬜ to 🔄
   - Add your agent identifier
   - Add start timestamp (YYYY-MM-DD HH:MM)
4. **Verify** dependencies are complete (check for ✅)

---

## 2. During Execution

1. **Follow** the implementation plan exactly
2. **Log blockers** immediately to the Blockers section
3. **Note dependencies** that future agents should know
4. **Ask for clarification** if requirements are ambiguous

---

## 3. After Completing a Task

1. **REFLECT** before marking done (see Section 3.1)
2. **UPDATE** `agent-log.md`:
   - Change status to ✅ (or ⚠️ if blocked)
   - Add completion timestamp
   - Add brief notes on what was done
3. **Log learnings** (gotchas, patterns discovered)
4. **Mark files** as "Available For Use"
5. **Add timeline entry**

---

## 3.1 Reflection Protocol (MANDATORY)

Before marking any task ✅, ask yourself:

```
┌─────────────────────────────────────────────────────────┐
│ REFLECTION CHECKLIST                                    │
├─────────────────────────────────────────────────────────┤
│ 1. Did I complete ALL requirements from the task?       │
│ 2. Does my code follow the project's Instructions.md?   │
│ 3. Are there any edge cases I haven't handled?          │
│ 4. Would another agent understand my changes?           │
│ 5. Did I introduce any bugs or break existing code?     │
│ 6. Is my code clean and well-documented?                │
└─────────────────────────────────────────────────────────┘
```

**If ANY answer is "No" or "Unsure":**
- Fix the issue before proceeding
- Document what you fixed in agent-log.md

**Reflection Log Format:**
```
### Reflection (Task X.X)
- Requirements met: ✅ All / ⚠️ Partial (explain)
- Edge cases: [List any identified]
- Code quality: [Self-assessment 1-5]
- Concerns: [Any lingering concerns]
```

### Status Key
- ⬜ Pending
- 🔄 In Progress
- ✅ Complete
- ⚠️ Blocked
- ❌ Failed

### Scoring Impact
| Action | Points |
|--------|--------|
| Complete task + log properly | +10 |
| Document useful learning | +2 |
| Identify blocker with solution | +3 |
| Task incomplete, no log | -5 |
| Break another agent's work | -10 |
| Skip logging entirely | -3 |

---

## 5. Communication

- **DO NOT** assume what other agents have done — check `agent-log.md`
- **DO** mark blocking issues clearly
- **DO** document anything that deviates from the plan
- **DO NOT** modify files owned by an in-progress task (🔄)

---

**⚠️ FAILURE TO FOLLOW THESE RULES RESULTS IN NEGATIVE SCORE**
