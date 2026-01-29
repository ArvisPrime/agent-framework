# Workflow: Verify Phase
## Post-Phase Verification & Scoring

---

## Steps

1. **Run verification command**
   ```bash
   agent-framework verify
   ```
   
   This runs:
   ```bash
   npm run build && npm run lint
   ```

2. **Check build output**
   - ✅ No TypeScript errors
   - ✅ No missing imports
   - ✅ No build warnings

3. **Check lint output**
   - ✅ No ESLint errors
   - ✅ No Prettier issues (if configured)

4. **Review agent-log.md**
   Check:
   - [ ] All phase tasks show ✅
   - [ ] No unresolved ⚠️ blockers
   - [ ] Learnings documented
   - [ ] Files marked "Available For Use"

5. **Update Agent Scorecard**
   In agent-log.md, calculate scores:
   - +10 per completed task with proper log
   - +2 per documented learning
   - +3 per blocker identified with solution
   - -5 if task incomplete without log
   - -10 if agent broke another's work

6. **Add timeline entry**
   ```markdown
   | [TIMESTAMP] | Supervisor | Phase X Verification Complete. Build Passing. | - |
   ```

7. **Report results**
   Format:
   ```
   Phase [X] Verification Complete
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Build Status: ✅ Pass
   Lint Status:  ✅ Pass
   Tasks Complete: Y/Z
   Top Agent: [Name] (Score: N)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Ready to start Phase [X+1].
   ```

---

## If Verification Fails

1. Identify the error
2. Find responsible task/agent
3. Deduct points (-5 for lint, -10 for build break)
4. Fix the issue (as Supervisor)
5. Log fix in timeline
6. Re-run verification
