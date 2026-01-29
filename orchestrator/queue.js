/**
 * Queue Manager
 * 
 * Manages the task queue (agent-queue.md) for multi-agent coordination.
 * Includes retry logic and file locking.
 */

import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'fs';
import { join, dirname } from 'path';

// Default retry configuration
const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_RETRY_DELAY_MS = 5000; // 5 seconds base delay

export class QueueManager {
    constructor(queuePath, options = {}) {
        this.queuePath = queuePath;
        this.lockDir = dirname(queuePath);
        this.maxRetries = options.maxRetries || DEFAULT_MAX_RETRIES;
        this.retryDelayMs = options.retryDelayMs || DEFAULT_RETRY_DELAY_MS;
        this.ensureQueue();
    }

    /**
     * Ensure the queue file exists with proper header
     */
    ensureQueue() {
        if (!existsSync(this.queuePath)) {
            const template = `# Agent Task Queue

| ID | Task | Status | Persona | Assigned | Retries | Prompt |
|----|------|--------|---------|----------|---------|--------|
`;
            writeFileSync(this.queuePath, template);
        }
    }

    // ─────────────────────────────────────────────────────────────
    // FILE LOCKING
    // ─────────────────────────────────────────────────────────────

    /**
     * Acquire a lock on a file to prevent concurrent modifications
     * @param {string} resourceId - Unique identifier for the resource (e.g., file path or task ID)
     * @param {number} timeoutMs - Max time to wait for lock (default 30s)
     * @returns {boolean} - True if lock acquired, false if timeout
     */
    acquireLock(resourceId, timeoutMs = 30000) {
        const lockFile = join(this.lockDir, `.lock_${resourceId.replace(/[^a-zA-Z0-9]/g, '_')}`);
        const startTime = Date.now();

        while (Date.now() - startTime < timeoutMs) {
            try {
                // Attempt to create lock file (fails if exists)
                if (!existsSync(lockFile)) {
                    writeFileSync(lockFile, JSON.stringify({
                        lockedBy: process.pid,
                        lockedAt: new Date().toISOString(),
                        resource: resourceId
                    }));
                    return true;
                }

                // Check if lock is stale (older than 5 minutes)
                const lockData = JSON.parse(readFileSync(lockFile, 'utf-8'));
                const lockAge = Date.now() - new Date(lockData.lockedAt).getTime();
                if (lockAge > 5 * 60 * 1000) {
                    // Stale lock, take over
                    unlinkSync(lockFile);
                    continue;
                }

                // Wait and retry
                Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
            } catch (e) {
                // Lock file was deleted between check and read, retry
            }
        }

        return false; // Timeout
    }

    /**
     * Release a lock
     */
    releaseLock(resourceId) {
        const lockFile = join(this.lockDir, `.lock_${resourceId.replace(/[^a-zA-Z0-9]/g, '_')}`);
        try {
            if (existsSync(lockFile)) {
                unlinkSync(lockFile);
            }
        } catch (e) {
            // Ignore errors on release
        }
    }

    // ─────────────────────────────────────────────────────────────
    // QUEUE OPERATIONS
    // ─────────────────────────────────────────────────────────────

    /**
     * Add a task to the queue with retry support
     */
    add(id, task, persona, prompt, maxRetries = this.maxRetries) {
        const content = readFileSync(this.queuePath, 'utf-8');

        // Escape prompt for markdown table (replace pipes and newlines)
        const escapedPrompt = prompt
            .replace(/\|/g, '\\|')
            .replace(/\n/g, '<br>')
            .slice(0, 500) + '...'; // Truncate for readability

        const newRow = `| ${id} | ${task} | PENDING | ${persona} | - | 0/${maxRetries} | ${escapedPrompt} |\n`;

        writeFileSync(this.queuePath, content + newRow);
    }

    /**
     * Get all pending tasks
     */
    getPending() {
        const content = readFileSync(this.queuePath, 'utf-8');
        const lines = content.split('\n');

        return lines
            .filter(line => line.includes('| PENDING |'))
            .map(line => {
                const cells = line.split('|').map(c => c.trim()).filter(Boolean);
                return {
                    id: cells[0],
                    task: cells[1],
                    persona: cells[3],
                    retries: cells[5] || '0/3',
                };
            });
    }

    /**
     * Claim a task (update status to CLAIMED) with lock
     */
    claim(id, agentId) {
        if (!this.acquireLock(`task_${id}`)) {
            console.error(`Failed to acquire lock for task ${id}`);
            return false;
        }

        try {
            let content = readFileSync(this.queuePath, 'utf-8');

            // Replace PENDING with CLAIMED for this task ID
            const regex = new RegExp(`\\| ${id} \\| ([^|]+) \\| PENDING \\|`, 'g');
            content = content.replace(regex, `| ${id} | $1 | CLAIMED |`);

            // Add agent ID
            content = content.replace(
                new RegExp(`\\| ${id} \\| ([^|]+) \\| CLAIMED \\| ([^|]+) \\| - \\|`),
                `| ${id} | $1 | CLAIMED | $2 | ${agentId} |`
            );

            writeFileSync(this.queuePath, content);
            return true;
        } finally {
            this.releaseLock(`task_${id}`);
        }
    }

    /**
     * Mark task as done
     */
    complete(id) {
        let content = readFileSync(this.queuePath, 'utf-8');
        content = content.replace(
            new RegExp(`\\| ${id} \\| ([^|]+) \\| (CLAIMED|IN_PROGRESS) \\|`),
            `| ${id} | $1 | DONE |`
        );
        writeFileSync(this.queuePath, content);
    }

    /**
     * Mark task as failed and potentially retry
     * @returns {boolean} - True if task will be retried, false if max retries exceeded
     */
    fail(id, reason) {
        let content = readFileSync(this.queuePath, 'utf-8');

        // Parse current retry count
        const retryMatch = content.match(new RegExp(`\\| ${id} \\|[^|]+\\|[^|]+\\|[^|]+\\|[^|]+\\| (\\d+)/(\\d+) \\|`));

        if (retryMatch) {
            const currentRetries = parseInt(retryMatch[1]);
            const maxRetries = parseInt(retryMatch[2]);

            if (currentRetries < maxRetries) {
                // Increment retry count and reset to PENDING
                const newRetries = currentRetries + 1;
                content = content.replace(
                    new RegExp(`\\| ${id} \\| ([^|]+) \\| (CLAIMED|IN_PROGRESS) \\| ([^|]+) \\| ([^|]+) \\| ${currentRetries}/${maxRetries} \\|`),
                    `| ${id} | $1 | PENDING | $3 | - | ${newRetries}/${maxRetries} |`
                );
                writeFileSync(this.queuePath, content);

                console.log(`Task ${id} failed, retry ${newRetries}/${maxRetries} scheduled`);
                return true; // Will retry
            }
        }

        // Max retries exceeded, mark as FAILED
        content = content.replace(
            new RegExp(`\\| ${id} \\| ([^|]+) \\| (CLAIMED|IN_PROGRESS) \\|`),
            `| ${id} | $1 | FAILED |`
        );
        writeFileSync(this.queuePath, content);

        console.log(`Task ${id} failed permanently after max retries`);
        return false; // No more retries
    }

    /**
     * Get queue statistics
     */
    getStats() {
        const content = readFileSync(this.queuePath, 'utf-8');
        return {
            pending: (content.match(/\| PENDING \|/g) || []).length,
            claimed: (content.match(/\| CLAIMED \|/g) || []).length,
            inProgress: (content.match(/\| IN_PROGRESS \|/g) || []).length,
            done: (content.match(/\| DONE \|/g) || []).length,
            failed: (content.match(/\| FAILED \|/g) || []).length,
        };
    }

    /**
     * Get retry delay with exponential backoff
     */
    getRetryDelay(retryCount) {
        return this.retryDelayMs * Math.pow(2, retryCount);
    }
}

