/**
 * Prompt Builder
 * 
 * Dynamically generates agent prompts based on task description and persona.
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

export class PromptBuilder {
    constructor(frameworkRoot) {
        this.frameworkRoot = frameworkRoot;
        this.personasDir = join(frameworkRoot, 'personas');
    }

    /**
     * Extract tasks for a specific phase from implementation plan
     */
    extractPhase(planContent, phaseNumber) {
        const tasks = [];
        const lines = planContent.split('\n');

        let inPhase = false;
        let currentTask = null;

        for (const line of lines) {
            // Detect phase header (e.g., "# PHASE 2:" or "## Phase 2")
            const phaseMatch = line.match(/^#+\s*PHASE\s*(\d+)/i);
            if (phaseMatch) {
                inPhase = parseInt(phaseMatch[1]) === phaseNumber;
                continue;
            }

            // If in target phase, look for task headers (e.g., "## 2.1 Create Zod schema")
            if (inPhase) {
                const taskMatch = line.match(/^##\s*(\d+\.\d+)\s+(.+)/);
                if (taskMatch) {
                    if (currentTask) tasks.push(currentTask);
                    currentTask = {
                        id: taskMatch[1],
                        description: taskMatch[2].trim(),
                        steps: '',
                        file: null,
                        dependsOn: []
                    };
                }

                // Extract file path
                const fileMatch = line.match(/\*\*File:\*\*\s*`?([^`\n]+)`?/);
                if (fileMatch && currentTask) {
                    currentTask.file = fileMatch[1].trim();
                }

                // Extract dependencies
                const depsMatch = line.match(/Depends On[:\s]+([^\n]+)/i);
                if (depsMatch && currentTask) {
                    currentTask.dependsOn = depsMatch[1].split(',').map(d => d.trim()).filter(Boolean);
                }

                // Accumulate steps
                if (currentTask && line.startsWith('-')) {
                    currentTask.steps += line + '\n';
                }
            }
        }

        // Push last task
        if (currentTask) tasks.push(currentTask);

        return tasks;
    }

    /**
     * Select persona based on task description keywords
     */
    selectPersona(taskDescription) {
        const patterns = {
            'architect': /architecture|tech stack|framework choice|system design|database choice/i,
            'product-manager': /prd|requirements|breakdown|validate plan|prioritize|metrics/i,
            'critic': /review|critique|audit|check|verify code|code quality/i,
            'developer-backend': /api|route|server action|database|firestore|firebase|auth|admin/i,
            'developer-frontend': /component|style|animation|tailwind|ui|wizard|form|input/i,
            'designer': /copy|ux|polish|premium|feel|brand|typography|color/i,
            'security': /auth|owasp|rate limit|secret|csp|xss|injection/i,
            'qa': /test|verify|lint|build|lighthouse|audit/i,
            'supervisor': /coordinate|verify phase|spawn|monitor|advance/i,
        };

        for (const [persona, regex] of Object.entries(patterns)) {
            if (regex.test(taskDescription)) {
                return persona;
            }
        }

        // Default based on file type
        if (/\.tsx?$/.test(taskDescription)) return 'developer-frontend';
        if (/route\.ts|action/.test(taskDescription)) return 'developer-backend';

        return 'developer-backend';
    }

    /**
     * Build a complete prompt for a task
     */
    build(task, persona, config) {
        const baseRules = this.loadPersona('_base');
        const personaRules = this.loadPersona(persona);

        return `${baseRules}

${personaRules}

---

## Your Assigned Task

**Task ID:** ${task.id}
**Description:** ${task.description}
**Target File:** ${task.file || 'See implementation-plan.md'}

### Execution Steps
${task.steps || 'Follow the implementation-plan.md for detailed steps.'}

### Dependencies
${task.dependsOn.length > 0
                ? `Check agent-log.md that these tasks are ✅ Complete before starting:\n${task.dependsOn.map(d => `- Task ${d}`).join('\n')}`
                : 'No dependencies. You can start immediately.'}

### Completion Criteria
1. File created/modified at the correct path
2. No TypeScript errors (\`npm run build\` passes)
3. Update \`agent-log.md\`:
   - Change status to ✅
   - Add completion timestamp
   - Add any learnings
   - Add file to "Available For Use"

### Logging Reminder
**FAILURE TO UPDATE agent-log.md WILL RESULT IN NEGATIVE SCORE.**
`;
    }

    /**
     * Build a prompt for manual spawn (no specific task)
     */
    buildManual(persona, taskDescription, config) {
        const baseRules = this.loadPersona('_base');
        const personaRules = this.loadPersona(persona);

        return `${baseRules}

${personaRules}

---

## Your Assignment

${taskDescription}

### Instructions
1. Read \`${config.instructionsPath}\` for project-specific rules
2. Read \`${config.logPath}\` to understand current state
3. Execute the task above
4. Update \`${config.logPath}\` with your work

**FAILURE TO UPDATE agent-log.md WILL RESULT IN NEGATIVE SCORE.**
`;
    }

    /**
     * Load persona template from file
     */
    loadPersona(name) {
        const path = join(this.personasDir, `${name}.md`);
        if (existsSync(path)) {
            return readFileSync(path, 'utf-8');
        }
        return `# Persona: ${name}\n\nNo custom rules defined.`;
    }
}
