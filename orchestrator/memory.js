/**
 * Memory Manager
 * 
 * JSON-based memory layer for agents. No database required.
 * 
 * Memory Types:
 * - Session: Current project context (cleared per project)
 * - Learnings: Persistent insights across projects
 * - Entities: Facts about code, users, patterns
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';

export class MemoryManager {
    constructor(projectRoot) {
        this.memoryDir = join(projectRoot, 'Agent instructions', '.memory');
        this.sessionPath = join(this.memoryDir, 'session.json');
        this.learningsPath = join(this.memoryDir, 'learnings.json');
        this.entitiesPath = join(this.memoryDir, 'entities.json');

        this.ensureMemoryDir();
    }

    /**
     * Ensure memory directory exists
     */
    ensureMemoryDir() {
        if (!existsSync(this.memoryDir)) {
            mkdirSync(this.memoryDir, { recursive: true });
        }

        // Initialize files if they don't exist
        if (!existsSync(this.sessionPath)) {
            this.writeJSON(this.sessionPath, {
                projectName: null,
                currentPhase: 0,
                activeAgents: [],
                context: {},
                startedAt: new Date().toISOString()
            });
        }

        if (!existsSync(this.learningsPath)) {
            this.writeJSON(this.learningsPath, {
                patterns: [],
                gotchas: [],
                bestPractices: []
            });
        }

        if (!existsSync(this.entitiesPath)) {
            this.writeJSON(this.entitiesPath, {
                files: {},
                components: {},
                apis: {}
            });
        }
    }

    // ─────────────────────────────────────────────────────────────
    // SESSION MEMORY (Current Project Context)
    // ─────────────────────────────────────────────────────────────

    /**
     * Get current session data
     */
    getSession() {
        return this.readJSON(this.sessionPath);
    }

    /**
     * Update session data
     */
    updateSession(updates) {
        const session = this.getSession();
        Object.assign(session, updates, { updatedAt: new Date().toISOString() });
        this.writeJSON(this.sessionPath, session);
        return session;
    }

    /**
     * Set current context (what the agents are working on)
     */
    setContext(key, value) {
        const session = this.getSession();
        session.context[key] = value;
        this.writeJSON(this.sessionPath, session);
    }

    /**
     * Get context value
     */
    getContext(key) {
        return this.getSession().context[key];
    }

    /**
     * Clear session for new project
     */
    clearSession() {
        this.writeJSON(this.sessionPath, {
            projectName: null,
            currentPhase: 0,
            activeAgents: [],
            context: {},
            startedAt: new Date().toISOString()
        });
    }

    // ─────────────────────────────────────────────────────────────
    // LEARNINGS (Persistent Across Projects)
    // ─────────────────────────────────────────────────────────────

    /**
     * Add a learning/insight
     */
    addLearning(type, learning) {
        const learnings = this.readJSON(this.learningsPath);

        const entry = {
            content: learning,
            addedAt: new Date().toISOString(),
            project: this.getSession().projectName
        };

        if (type === 'pattern') {
            learnings.patterns.push(entry);
        } else if (type === 'gotcha') {
            learnings.gotchas.push(entry);
        } else if (type === 'bestPractice') {
            learnings.bestPractices.push(entry);
        }

        this.writeJSON(this.learningsPath, learnings);
    }

    /**
     * Get all learnings
     */
    getLearnings() {
        return this.readJSON(this.learningsPath);
    }

    /**
     * Search learnings for relevant context
     */
    searchLearnings(query) {
        const learnings = this.getLearnings();
        const queryLower = query.toLowerCase();

        return {
            patterns: learnings.patterns.filter(l => l.content.toLowerCase().includes(queryLower)),
            gotchas: learnings.gotchas.filter(l => l.content.toLowerCase().includes(queryLower)),
            bestPractices: learnings.bestPractices.filter(l => l.content.toLowerCase().includes(queryLower))
        };
    }

    // ─────────────────────────────────────────────────────────────
    // ENTITIES (Facts About Codebase)
    // ─────────────────────────────────────────────────────────────

    /**
     * Register a file and its metadata
     */
    registerFile(filePath, metadata) {
        const entities = this.readJSON(this.entitiesPath);
        entities.files[filePath] = {
            ...metadata,
            registeredAt: new Date().toISOString()
        };
        this.writeJSON(this.entitiesPath, entities);
    }

    /**
     * Register a component
     */
    registerComponent(name, metadata) {
        const entities = this.readJSON(this.entitiesPath);
        entities.components[name] = {
            ...metadata,
            registeredAt: new Date().toISOString()
        };
        this.writeJSON(this.entitiesPath, entities);
    }

    /**
     * Register an API endpoint
     */
    registerAPI(path, metadata) {
        const entities = this.readJSON(this.entitiesPath);
        entities.apis[path] = {
            ...metadata,
            registeredAt: new Date().toISOString()
        };
        this.writeJSON(this.entitiesPath, entities);
    }

    /**
     * Get all entities
     */
    getEntities() {
        return this.readJSON(this.entitiesPath);
    }

    /**
     * Get file metadata
     */
    getFile(filePath) {
        return this.getEntities().files[filePath];
    }

    // ─────────────────────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────────────────────

    readJSON(path) {
        try {
            return JSON.parse(readFileSync(path, 'utf-8'));
        } catch {
            return {};
        }
    }

    writeJSON(path, data) {
        writeFileSync(path, JSON.stringify(data, null, 2));
    }

    /**
     * Export memory summary for agent context
     */
    exportForAgent() {
        const session = this.getSession();
        const learnings = this.getLearnings();
        const entities = this.getEntities();

        return `## Memory Context

### Session
- Project: ${session.projectName || 'Unknown'}
- Phase: ${session.currentPhase}
- Active Agents: ${session.activeAgents.length}

### Recent Learnings
${learnings.gotchas.slice(-3).map(g => `- ⚠️ ${g.content}`).join('\n') || 'None'}

### Known Components
${Object.keys(entities.components).slice(0, 10).join(', ') || 'None registered'}

### Known APIs
${Object.keys(entities.apis).slice(0, 10).join(', ') || 'None registered'}
`;
    }
}
