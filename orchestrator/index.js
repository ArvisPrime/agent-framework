#!/usr/bin/env node

/**
 * Agent Framework Orchestrator
 * 
 * CLI entry point for managing multi-agent workflows.
 */

import { program } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, readFileSync, writeFileSync, mkdirSync, cpSync } from 'fs';
import { QueueManager } from './queue.js';
import { PromptBuilder } from './prompt-builder.js';
import { Monitor } from './monitor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const FRAMEWORK_ROOT = join(__dirname, '..');

program
    .name('agent-framework')
    .description('Multi-agent orchestration for AI-assisted development')
    .version('1.0.0');

// ─────────────────────────────────────────────────────────────
// INIT COMMAND
// ─────────────────────────────────────────────────────────────
program
    .command('init')
    .description('Initialize agent framework in current project')
    .option('-d, --dir <path>', 'Target directory', './Agent instructions')
    .action(async (options) => {
        const spinner = ora('Initializing agent framework...').start();

        const targetDir = options.dir;
        if (!existsSync(targetDir)) {
            mkdirSync(targetDir, { recursive: true });
        }

        // Copy templates
        const templates = ['Instructions.md', 'agent-log.md', 'agent-queue.md', 'implementation-plan.md', 'prd.md'];
        for (const template of templates) {
            const src = join(FRAMEWORK_ROOT, 'templates', template);
            const dest = join(targetDir, template);
            if (existsSync(src) && !existsSync(dest)) {
                cpSync(src, dest);
                spinner.text = `Created ${template}`;
            }
        }

        // Create config file
        const config = {
            projectName: 'My Project',
            instructionsPath: join(targetDir, 'Instructions.md'),
            logPath: join(targetDir, 'agent-log.md'),
            queuePath: join(targetDir, 'agent-queue.md'),
            planPath: join(targetDir, 'implementation-plan.md'),
            maxWorkers: 5,
            verifyCommand: 'npm run build && npm run lint'
        };
        writeFileSync('.agent-framework.json', JSON.stringify(config, null, 2));

        spinner.succeed(chalk.green('Agent framework initialized!'));
        console.log(chalk.dim(`\nNext steps:`));
        console.log(`  1. Edit ${chalk.cyan(join(targetDir, 'prd.md'))} with your project vision`);
        console.log(`  2. Run ${chalk.cyan('agent-framework spawn --persona=product-manager')} to generate phases`);
        console.log(`  3. Run ${chalk.cyan('agent-framework run --phase=1 --workers=4')}`);
    });

// ─────────────────────────────────────────────────────────────
// RUN COMMAND
// ─────────────────────────────────────────────────────────────
program
    .command('run')
    .description('Execute a phase with parallel workers')
    .requiredOption('-p, --phase <number>', 'Phase number to execute')
    .option('-w, --workers <number>', 'Number of parallel workers', '4')
    .action(async (options) => {
        const spinner = ora(`Starting Phase ${options.phase} with ${options.workers} workers...`).start();

        const config = loadConfig();
        const queue = new QueueManager(config.queuePath);
        const builder = new PromptBuilder(FRAMEWORK_ROOT);

        // 1. Parse implementation plan for this phase
        const plan = readFileSync(config.planPath, 'utf-8');
        const tasks = builder.extractPhase(plan, parseInt(options.phase));

        if (tasks.length === 0) {
            spinner.fail(chalk.red(`No tasks found for Phase ${options.phase}`));
            return;
        }

        // 2. Generate prompts and add to queue
        for (const task of tasks) {
            const persona = builder.selectPersona(task.description);
            const prompt = builder.build(task, persona, config);
            queue.add(task.id, task.description, persona, prompt);
        }

        spinner.succeed(`Queued ${tasks.length} tasks for Phase ${options.phase}`);
        console.log(chalk.dim(`\nWorkers should poll ${chalk.cyan(config.queuePath)} for PENDING tasks.`));
        console.log(chalk.dim(`Monitor progress with: ${chalk.cyan('agent-framework status')}`));

        // 3. Start monitor if in auto mode
        // (For manual mode, workers are spawned separately)
    });

// ─────────────────────────────────────────────────────────────
// SPAWN COMMAND
// ─────────────────────────────────────────────────────────────
program
    .command('spawn')
    .description('Spawn a single agent with a specific persona')
    .requiredOption('--persona <name>', 'Persona to use (e.g., designer, developer-backend)')
    .option('--task <description>', 'Task description')
    .action(async (options) => {
        const config = loadConfig();
        const builder = new PromptBuilder(FRAMEWORK_ROOT);

        const prompt = builder.buildManual(options.persona, options.task || 'Review and improve the codebase', config);

        console.log(chalk.green('\n═══════════════════════════════════════════════════════════'));
        console.log(chalk.green(' COPY THIS PROMPT INTO A NEW AGENT SESSION:'));
        console.log(chalk.green('═══════════════════════════════════════════════════════════\n'));
        console.log(prompt);
        console.log(chalk.green('\n═══════════════════════════════════════════════════════════\n'));
    });

// ─────────────────────────────────────────────────────────────
// VERIFY COMMAND
// ─────────────────────────────────────────────────────────────
program
    .command('verify')
    .description('Run verification and update scorecard')
    .action(async () => {
        const spinner = ora('Running verification...').start();
        const config = loadConfig();

        try {
            const { execSync } = await import('child_process');
            execSync(config.verifyCommand, { stdio: 'inherit' });
            spinner.succeed(chalk.green('Verification passed!'));
        } catch (error) {
            spinner.fail(chalk.red('Verification failed. Fix issues before proceeding.'));
            process.exit(1);
        }
    });

// ─────────────────────────────────────────────────────────────
// STATUS COMMAND
// ─────────────────────────────────────────────────────────────
program
    .command('status')
    .description('Show current progress')
    .action(async () => {
        const config = loadConfig();
        const log = readFileSync(config.logPath, 'utf-8');

        // Count task statuses
        const pending = (log.match(/⬜/g) || []).length;
        const inProgress = (log.match(/🔄/g) || []).length;
        const complete = (log.match(/✅/g) || []).length;
        const blocked = (log.match(/⚠️/g) || []).length;

        console.log(chalk.bold('\n📊 Agent Framework Status\n'));
        console.log(`  ${chalk.gray('⬜ Pending:')}     ${pending}`);
        console.log(`  ${chalk.blue('🔄 In Progress:')} ${inProgress}`);
        console.log(`  ${chalk.green('✅ Complete:')}    ${complete}`);
        console.log(`  ${chalk.yellow('⚠️ Blocked:')}     ${blocked}`);
        console.log();
    });

// ─────────────────────────────────────────────────────────────
// SCORE COMMAND
// ─────────────────────────────────────────────────────────────
program
    .command('score')
    .description('Calculate agent scores from agent-log.md')
    .action(async () => {
        const config = loadConfig();
        const log = readFileSync(config.logPath, 'utf-8');

        console.log(chalk.bold('\n📊 Agent Scorecard\n'));

        // Parse agent entries
        const agents = new Map();
        const lines = log.split('\n');

        for (const line of lines) {
            // Match log entries like: | 2.1 | ✅ | Agent-1 | ...
            const match = line.match(/\|\s*[\d.]+\s*\|\s*(⬜|🔄|✅|⚠️|❌)\s*\|\s*([^|]+)\s*\|/);
            if (match) {
                const [, status, agent] = match;
                const agentName = agent.trim();
                if (agentName && agentName !== '-') {
                    if (!agents.has(agentName)) {
                        agents.set(agentName, { complete: 0, inProgress: 0, blocked: 0, failed: 0, score: 0 });
                    }
                    const stats = agents.get(agentName);
                    if (status === '✅') { stats.complete++; stats.score += 10; }
                    if (status === '🔄') { stats.inProgress++; }
                    if (status === '⚠️') { stats.blocked++; stats.score += 3; } // Identified blocker
                    if (status === '❌') { stats.failed++; stats.score -= 5; }
                }
            }
        }

        // Count learnings
        const learnings = (log.match(/### Reflection|### Learning|Learned:|Gotcha:/gi) || []).length;

        if (agents.size === 0) {
            console.log(chalk.dim('  No agent activity found in log.'));
        } else {
            console.log('  Agent           | ✅ | 🔄 | ⚠️ | Score');
            console.log('  ────────────────|────|────|────|──────');
            for (const [name, stats] of agents) {
                stats.score += Math.floor(learnings / agents.size) * 2; // Distribute learning points
                console.log(`  ${name.padEnd(16)}| ${String(stats.complete).padEnd(3)}| ${String(stats.inProgress).padEnd(3)}| ${String(stats.blocked).padEnd(3)}| ${stats.score}`);
            }
        }

        console.log(chalk.dim(`\n  Learnings documented: ${learnings} (+${learnings * 2} points distributed)`));
        console.log();
    });

// ─────────────────────────────────────────────────────────────
// DEPS COMMAND (Dependency Graph)
// ─────────────────────────────────────────────────────────────
program
    .command('deps')
    .description('Generate dependency graph from implementation plan')
    .option('-p, --phase <number>', 'Show deps for specific phase')
    .action(async (options) => {
        const config = loadConfig();
        const plan = readFileSync(config.planPath, 'utf-8');

        console.log(chalk.bold('\n🔗 Task Dependency Graph\n'));

        const deps = new Map();
        const lines = plan.split('\n');
        let currentTask = null;

        for (const line of lines) {
            // Match task headers like: ## 2.1 Create Zod schema
            const taskMatch = line.match(/^##\s*(\d+\.\d+)\s+(.+)/);
            if (taskMatch) {
                currentTask = taskMatch[1];
                deps.set(currentTask, { name: taskMatch[2].trim(), dependsOn: [] });
            }

            // Match dependency declarations
            const depMatch = line.match(/Depends On[:\s]+([^\n]+)/i);
            if (depMatch && currentTask && deps.has(currentTask)) {
                const taskDeps = depMatch[1].split(',')
                    .map(d => d.trim())
                    .filter(d => /^\d+\.\d+$/.test(d) || /Task\s*\d+\.\d+/.test(d))
                    .map(d => d.replace(/Task\s*/i, ''));
                deps.get(currentTask).dependsOn = taskDeps;
            }
        }

        // Filter by phase if specified
        let filteredDeps = deps;
        if (options.phase) {
            filteredDeps = new Map(
                [...deps].filter(([id]) => id.startsWith(options.phase + '.'))
            );
        }

        // Print as tree
        for (const [id, task] of filteredDeps) {
            const depsStr = task.dependsOn.length > 0
                ? chalk.yellow(` ← [${task.dependsOn.join(', ')}]`)
                : chalk.green(' ← (no deps, can start immediately)');
            console.log(`  ${chalk.cyan(id)} ${task.name}${depsStr}`);
        }

        // Identify parallelizable tasks (no deps or all deps satisfied)
        const noDeps = [...filteredDeps].filter(([, t]) => t.dependsOn.length === 0);
        if (noDeps.length > 0) {
            console.log(chalk.bold('\n  🚀 Parallelizable (no dependencies):'));
            noDeps.forEach(([id, t]) => console.log(`     ${chalk.green(id)} ${t.name}`));
        }

        console.log();
    });

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────
function loadConfig() {
    const configPath = '.agent-framework.json';
    if (!existsSync(configPath)) {
        console.error(chalk.red('No .agent-framework.json found. Run `agent-framework init` first.'));
        process.exit(1);
    }
    return JSON.parse(readFileSync(configPath, 'utf-8'));
}

program.parse();
