/**
 * Monitor
 * 
 * Watches agent-log.md for task completions and triggers phase transitions.
 */

import { watch } from 'chokidar';
import { readFileSync } from 'fs';

export class Monitor {
    constructor(logPath, onPhaseComplete) {
        this.logPath = logPath;
        this.onPhaseComplete = onPhaseComplete;
        this.expectedTasks = 0;
        this.watcher = null;
    }

    /**
     * Start monitoring for task completions
     */
    start(expectedTasks) {
        this.expectedTasks = expectedTasks;

        this.watcher = watch(this.logPath, {
            persistent: true,
            ignoreInitial: true,
        });

        this.watcher.on('change', () => {
            this.checkCompletion();
        });

        console.log(`Monitoring ${this.logPath} for ${expectedTasks} task completions...`);
    }

    /**
     * Check if all expected tasks are complete
     */
    checkCompletion() {
        const content = readFileSync(this.logPath, 'utf-8');

        // Count completed tasks in current phase
        const completed = (content.match(/✅/g) || []).length;
        const inProgress = (content.match(/🔄/g) || []).length;
        const blocked = (content.match(/⚠️/g) || []).length;

        console.log(`Progress: ${completed} ✅ | ${inProgress} 🔄 | ${blocked} ⚠️`);

        if (completed >= this.expectedTasks && inProgress === 0) {
            this.stop();
            this.onPhaseComplete();
        }
    }

    /**
     * Stop monitoring
     */
    stop() {
        if (this.watcher) {
            this.watcher.close();
            this.watcher = null;
        }
    }
}
