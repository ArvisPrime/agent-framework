# Workflow: Bootstrap Project
## Initialize Agent Framework in a New Project

---

## Steps

1. **Navigate to project root**
   ```bash
   cd /path/to/your/project
   ```

2. **Run init command**
   ```bash
   node ~/.agent-framework/orchestrator/index.js init
   ```
   
   Or if installed globally:
   ```bash
   agent-framework init
   ```

3. **Verify files created**
   - `Agent instructions/Instructions.md`
   - `Agent instructions/agent-log.md`
   - `Agent instructions/agent-queue.md`
   - `Agent instructions/implementation-plan.md`
   - `Agent instructions/prd.md`
   - `.agent-framework.json`

4. **Edit PRD**
   Open `Agent instructions/prd.md` and fill in:
   - Project name and description
   - Target users
   - Features (P0/P1/P2)
   - Data schema

5. **Spawn Product Manager**
   Generate implementation plan:
   ```bash
   agent-framework spawn --persona=product-manager --task="Create implementation plan from prd.md"
   ```
   
   Copy the output prompt to a new agent session.

6. **Review implementation plan**
   The PM agent will create `implementation-plan.md`.
   Review and approve before proceeding.

7. **Ready for execution**
   Start Phase 1:
   ```bash
   agent-framework run --phase=1 --workers=4
   ```
