# Agent Framework
## Reusable Multi-Agent Orchestration System

A drop-in framework for coordinating multiple AI agents on software development projects.

> **Important:** This framework lives in its own folder and generates only documentation files  
> (like `Agent instructions/`) in your project. It does NOT create any app files — agents do that.

---

## 🚀 Setup: Choose One Method

### Option A: GitHub Clone (Recommended)

```bash
# 1. Clone repo to your development folder (NOT inside a project)
cd ~/Documents/agents_ai  # or wherever you keep tools
git clone https://github.com/YOUR_USERNAME/agent-framework.git

# 2. Install dependencies once
cd agent-framework
npm install

# 3. Now you can use it with any project (see Usage below)
```

### Option B: Manual Copy

1. Download or copy the `agent-framework/` folder
2. Place it in a central location like `~/Documents/agents_ai/agent-framework/`
3. Run `npm install` inside it once

> **Where to put it:** Keep the framework folder OUTSIDE your projects.  
> Example: `~/Documents/agents_ai/agent-framework/` (the tool)  
> Your projects: `~/Documents/agents_ai/my-app/` (the apps you build)

---

## 📁 Folder Structure Explained

```
your-projects-folder/
│
├── agent-framework/           # ← THE TOOL (lives here, shared)
│   ├── orchestrator/          #    Core automation scripts
│   ├── personas/              #    Agent personality templates
│   ├── templates/             #    Project file templates
│   └── workflows/             #    Step-by-step guides
│
├── my-app/                    # ← YOUR PROJECT 1
│   ├── Agent instructions/    #    Generated docs for agents
│   │   ├── Instructions.md    #    Project-specific agent rules
│   │   ├── agent-log.md       #    Coordination log
│   │   ├── implementation-plan.md
│   │   └── prd.md
│   ├── .agent-framework.json  #    Config file
│   ├── package.json           #    Your app's dependencies
│   └── src/                   #    YOUR APP FILES (agents build these)
│
└── another-project/           # ← YOUR PROJECT 2
    ├── Agent instructions/
    └── ...
```

**Key point:** Agents read from `Agent instructions/` but write app code to `src/`, `app/`, etc.

---

## 🛠️ Usage: New Project Setup

### Step 1: Create Your Project Folder

```bash
mkdir ~/Documents/agents_ai/my-new-app
cd ~/Documents/agents_ai/my-new-app
```

### Step 2: Initialize the Framework

```bash
# Use absolute path to the framework
node ~/Documents/agents_ai/agent-framework/orchestrator/index.js init
```

This creates:
- `Agent instructions/Instructions.md` — Rules for agents
- `Agent instructions/agent-log.md` — Coordination log
- `Agent instructions/prd.md` — PRD template
- `Agent instructions/implementation-plan.md` — Plan template
- `.agent-framework.json` — Config file

### Step 3: Define Your Product (PRD)

Edit `Agent instructions/prd.md` with:
- Project name and goal
- Target users
- Features (P0/P1/P2)
- Tech preferences (or leave as "Any" for Architect to decide)

### Step 4: Generate Implementation Plan

```bash
# Spawn a Product Manager agent to create the plan
node ~/Documents/agents_ai/agent-framework/orchestrator/index.js spawn \
  --persona=product-manager \
  --task="Read prd.md and create implementation-plan.md with 3-5 phases"
```

Copy the printed prompt into a new agent session. The PM will create your plan.

### Step 5: Run Phase 1

```bash
# View task dependencies first
node ~/Documents/agents_ai/agent-framework/orchestrator/index.js deps --phase=1

# Queue up Phase 1 tasks
node ~/Documents/agents_ai/agent-framework/orchestrator/index.js run --phase=1 --workers=4
```

### Step 6: Spawn Worker Agents

For each task in `agent-queue.md`:
1. Open a new agent session (Cursor, Claude, etc.)
2. Paste the task prompt
3. Let it work and update `agent-log.md`

### Step 7: Verify and Advance

```bash
# Check progress
node ~/Documents/agents_ai/agent-framework/orchestrator/index.js status

# Calculate scores
node ~/Documents/agents_ai/agent-framework/orchestrator/index.js score

# Run build/lint verification
node ~/Documents/agents_ai/agent-framework/orchestrator/index.js verify
```

Repeat Steps 5-7 for each phase.

---

## 📋 Commands Reference

| Command | Description |
|---------|-------------|
| `init` | Bootstrap framework files in current project |
| `run --phase=N --workers=M` | Queue phase N tasks for M parallel agents |
| `spawn --persona=X --task="Y"` | Generate prompt for specific persona/task |
| `status` | Show current progress from agent-log.md |
| `score` | Auto-calculate agent scores |
| `deps [--phase=N]` | Show task dependency graph |
| `verify` | Run build/lint and update scorecard |

---

## 🎭 Available Personas

| Persona | Triggers | Responsibilities |
|---------|----------|------------------|
| `architect` | tech stack, framework choice | Recommend optimal technology stack |
| `product-manager` | prd, requirements, phases | Create PRD, break down phases |
| `supervisor` | coordinate, verify phase | Spawn workers, run verification |
| `critic` | review, audit, code quality | Code review and quality assurance |
| `developer-backend` | api, route, database | Server actions, API routes |
| `developer-frontend` | component, style, animation | UI components, styling |
| `designer` | copy, ux, polish | Premium feel, micro-interactions |
| `security` | auth, owasp, secrets | Security audit, policies |
| `qa` | test, lint, build | Verification, testing |

---

## ⚙️ Configuration

The `init` command creates `.agent-framework.json` in your project:

```json
{
  "projectName": "My Project",
  "instructionsPath": "./Agent instructions/Instructions.md",
  "logPath": "./Agent instructions/agent-log.md",
  "queuePath": "./Agent instructions/agent-queue.md",
  "planPath": "./Agent instructions/implementation-plan.md",
  "maxWorkers": 5,
  "verifyCommand": "npm run build && npm run lint"
}
```

Edit `verifyCommand` to match your project's build/lint commands.

---

## 🔧 Troubleshooting

### "No .agent-framework.json found"
Run `init` first: `node ~/path/to/agent-framework/orchestrator/index.js init`

### Agents not updating agent-log.md
Check that `Instructions.md` is in the agent's context. Re-paste the base rules.

### Tasks stuck in queue
Check dependencies with `deps` command. A task might be waiting for upstream work.

---

## License

MIT — Use freely in your projects.
