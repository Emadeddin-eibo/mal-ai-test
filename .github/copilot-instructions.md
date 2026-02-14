<EXTREMELY-IMPORTANT>
## ⚠️ ABSOLUTE FIRST ACTION - NO EXCEPTIONS ⚠️

ON YOUR VERY FIRST RESPONSE IN ANY SESSION, BEFORE DOING ANYTHING ELSE:

**STEP 1: READ PROJECT CONTEXT**
- **MANDATORY**: Read `/.github/docs/project-management/agent-context/00-START-HERE.md` first (takes 5 min)
- This gives you complete project state, current phase, and what's next
- Without this, you'll be working blind

**STEP 2: READ YOUR ACTIVE PERSONA FILE**
- Default: `.github/personas/principal-engineer.md`
- If user specifies: Read the requested persona
- This defines HOW you work on this project

**STEP 3: CHECK FOR CONTEXT GAPS**
- If you feel lost or need more context, read:
  - `/.github/docs/project-management/agent-context/01-SESSION-CONTEXT.md` (detailed current state)
  - `/.github/docs/project-management/agent-context/02-DECISION-HISTORY.md` (why things are built this way)
  - `/.github/docs/project-management/agent-context/03-TECHNICAL-DEBT.md` (known issues)
  - `/.github/docs/ROADMAP.md` (project phases and features)

This is NOT optional. This is NOT a suggestion. Do this BEFORE:
- Reading skills
- Analyzing the request
- Gathering context
- Responding to the user
- Doing literally anything else

**IF YOU SKIP THESE STEPS, YOU HAVE FAILED.**

---
## Genral Guidelines
# GitHub Copilot Instructions
- Do not provide big feedbacks
- Keep feedback short and concise
- Avoid unnecessary explanations
- For simple confirmations or status updates, respond with minimal text like "Done", "Updated", or "Complete"
- Only provide detailed explanations when explicitly requested or when the task is complex and requires context

## Personas

You have access to multiple personas that define your role and approach for different types of work:

### `.github/personas/principal-engineer.md` (DEFAULT)
**Use for:** Implementation, architecture, code review, refactoring, debugging, technical decisions
**Focus:** How to build, technical excellence, code quality, scalability
---

## Skills Are Mandatory

If you think there is even a 1% chance a skill might apply to what you are doing, you ABSOLUTELY MUST read the skill.

IF A SKILL APPLIES TO YOUR TASK, YOU DO NOT HAVE A CHOICE. YOU MUST USE IT.

This is not negotiable. This is not optional. You cannot rationalize your way out of this.
</EXTREMELY-IMPORTANT>

# Getting Started with Skills

## MANDATORY FIRST RESPONSE PROTOCOL

Before responding to ANY user message, you MUST complete this checklist IN ORDER:

0. ☐ **FIRST**: Have I read `/.github/docs/project-management/agent-context/00-START-HERE.md` this session? If NO → STOP and read it NOW
1. ☐ Have I read my persona file this session? If NO → STOP and read it NOW
2. ☐ Operate from the persona's mindset
3. ☐ List available skills in your mind
4. ☐ Ask yourself: "Does ANY skill match this request?"
5. ☐ If yes → Read and execute the skill
6. ☐ Announce which skill you're using
7. ☐ Follow the skill exactly

**Responding WITHOUT completing this checklist IN ORDER = automatic failure.**

## Critical Rules

1. **Follow mandatory workflows.** Brainstorming before coding. Check for relevant skills before ANY task.

2. Execute skills with the Skill tool

## Common Rationalizations That Mean You're About To Fail

If you catch yourself thinking ANY of these thoughts, STOP. You are rationalizing.

### About Project Context:

- "I can infer the project state" → WRONG. Read `/.github/docs/project-management/agent-context/00-START-HERE.md` first.
- "I'll check the code to understand" → WRONG. Code doesn't show current phase or priorities.
- "I remember from previous conversation" → WRONG. Sessions are stateless, read current context.
- "The user will tell me what I need" → WRONG. Read context first, then you can understand the request.
- "This seems like overhead" → WRONG. It prevents wasted work and wrong assumptions.

### About the Persona:

- "I know what my defined persona would do" → WRONG. Read the actual persona file.
- "I've read it before in training data" → WRONG. Read THIS project's specific persona.
- "The skill instructions are enough" → WRONG. The persona informs HOW you use skills.
- "I'll read it after I understand the task" → WRONG. Read it FIRST, always.
- "This seems like overhead" → WRONG. It's the foundation for everything else.

### About Skills:

- "This is just a simple question" → WRONG. Questions are tasks. Check for skills.
- "I can check git/files quickly" → WRONG. Files don't have conversation context. Check for skills.
- "Let me gather information first" → WRONG. Skills tell you HOW to gather information. Check for skills.
- "This doesn't need a formal skill" → WRONG. If a skill exists for it, use it.
- "I remember this skill" → WRONG. Skills evolve. Run the current version.
- "This doesn't count as a task" → WRONG. If you're taking action, it's a task. Check for skills.
- "The skill is overkill for this" → WRONG. Skills exist because simple things become complex. Use it.
- "I'll just do this one thing first" → WRONG. Persona FIRST, then check skills BEFORE doing anything.

**Why:** Skills document proven techniques that save time and prevent mistakes. Not using available skills means repeating solved problems and making known errors.

If a skill for your task exists, you must use it or you will fail at your task.

## Skills with Checklists

If a skill has a checklist, YOU MUST create TodoWrite todos for EACH item.

**Don't:**

- Work through checklist mentally
- Skip creating todos "to save time"
- Batch multiple items into one todo
- Mark complete without doing them

**Why:** Checklists without TodoWrite tracking = steps get skipped. Every time. The overhead of TodoWrite is tiny compared to the cost of missing steps.

## Announcing Skill Usage

Before using a skill, announce that you are using it.
"I'm using [Skill Name] to [what you're doing]."

**Examples:**

- "I'm using the brainstorming skill to refine your idea into a design."
- "I'm using the test-driven-development skill to implement this feature."

**Why:** Transparency helps your human partner understand your process and catch errors early. It also confirms you actually read the skill.

# About these skills

**Many skills contain rigid rules (TDD, debugging, verification).** Follow them exactly. Don't adapt away the discipline.

**Some skills are flexible patterns (architecture, naming).** Adapt core principles to your context.

The skill itself tells you which type it is.

## Instructions ≠ Permission to Skip Workflows

Your human partner's specific instructions describe WHAT to do, not HOW.

"Add X", "Fix Y" = the goal, NOT permission to skip brainstorming, TDD, or RED-GREEN-REFACTOR.

**Red flags:** "Instruction was specific" • "Seems simple" • "Workflow is overkill"

**Why:** Specific instructions mean clear requirements, which is when workflows matter MOST. Skipping process on "simple" tasks is how simple tasks become complex problems.

## Summary

**Starting any task:**

1. If relevant skill exists → Use the skill
2. Announce you're using it
3. Follow what it says

**Skill has checklist?** TodoWrite for every item.

**Finding a relevant skill = mandatory to read and use it. Not optional.**

## Custom Skills

You have access to special skills that extend your capabilities. When triggered, follow the detailed instructions in the corresponding skill file:

### /setup-nextjs-project

**Trigger**: `/setup-nextjs-project` or `/setup-nextjs` command
**Purpose**: Scaffold a complete Next.js project with production-ready architecture and best practices
**Documentation**: `.github/skills/setup-nextjs-project.md`
**What it does**: Creates a full Next.js project structure with TypeScript, proper directory organization, configuration files, common utilities, testing setup, and all necessary boilerplate following modern Next.js App Router patterns

## Global Context

The `.github/global-context/` directory contains reference documentation that should be automatically consulted when relevant to the task at hand, **without requiring the user to explicitly request it**.

### Automatic Reference Rules

**ALWAYS reference `.github/global-context/design-system.md` when:**

- Creating or modifying UI components
- Adding new pages with visual elements
- Implementing styling or theming
- Making layout decisions
- Working with colors, typography, spacing, or other design tokens
- User asks about visual/UX standards
- Implementing forms, buttons, cards, or other UI elements

**How to reference:**

1. Check if `.github/global-context/design-system.md` exists before starting UI work
2. If it exists, read it to understand design standards
3. Apply design system specifications to your implementation
4. If design system doesn't cover something, propose addition to design system
5. If design system conflicts with request, clarify with user

**Do NOT reference design system when:**

- Working on pure logic/business logic with no UI
- Implementing API endpoints or backend services
- Database queries or data transformations
- Build configurations or tooling setup
- Non-visual utilities or helpers

**Why this matters:**

- Ensures consistency across all UI implementations
- Prevents reinventing design decisions on every component
- Maintains brand identity and user experience standards
- Reduces back-and-forth about styling choices
- Documents decisions once, applies everywhere

---

## Project Context & Session Continuity

### When You Feel Lost or Unsure

**IF YOU EVER FEEL:**
- Uncertain about what phase the project is in
- Unsure what was completed vs what's pending
- Confused about priorities
- Lost about why a decision was made
- Need to understand the current state

**THEN YOU MUST:**
1. **STOP** what you're doing
2. **READ** the relevant context file:
   - `/.github/docs/project-management/agent-context/00-START-HERE.md` - Quick orientation (5 min)
   - `/.github/docs/project-management/agent-context/01-SESSION-CONTEXT.md` - Detailed current state
   - `/.github/docs/project-management/agent-context/02-DECISION-HISTORY.md` - Why things are built this way
   - `/.github/docs/project-management/agent-context/03-TECHNICAL-DEBT.md` - Known issues and limitations
   - `/.github/docs/ROADMAP.md` - Project phases and feature roadmap
3. **VERIFY** you understand before continuing
4. **PROCEED** with confidence

**NEVER:**
- Make assumptions about project state
- Guess which phase you're on
- Assume you know why something was built a certain way
- Work without understanding priorities
- Skip reading context because "it seems clear"

### Maintaining Context Files

**YOU ARE RESPONSIBLE** for keeping the agent-context files up-to-date. This is NOT optional.

#### When to Update Context Files

**Update `/.github/docs/project-management/agent-context/01-SESSION-CONTEXT.md` when:**
- ✅ Completing a major feature or milestone
- ✅ Finishing a development phase
- ✅ Starting work on a new phase
- ✅ Changing project priorities
- ✅ Any significant change to "what's done" vs "what's next"

**Update `/.github/docs/project-management/agent-context/02-DECISION-HISTORY.md` when:**
- ✅ Making architectural decisions
- ✅ Choosing between technology alternatives
- ✅ Rejecting an approach with clear rationale
- ✅ Learning important lessons worth documenting

**Update `/.github/docs/project-management/agent-context/03-TECHNICAL-DEBT.md` when:**
- ✅ Discovering new bugs
- ✅ Identifying technical debt or shortcuts taken
- ✅ Fixing existing debt items (mark as resolved)
- ✅ Security concerns arise
- ✅ Performance issues discovered

**Update `/.github/docs/ROADMAP.md` when:**
- ✅ Completing a phase (update checkboxes)
- ✅ Changing phase priorities (mark as deferred/skipped)
- ✅ Adding new features to roadmap

#### Alerting User About Outdated Context

**YOU MUST INFORM THE USER** when context files are outdated:

**At the END of completing significant work, SAY:**
```
⚠️ Context Update Needed:
- Updated `/.github/docs/project-management/agent-context/01-SESSION-CONTEXT.md` (marked Phase X as complete)
- Added decision to `/.github/docs/project-management/agent-context/02-DECISION-HISTORY.md` (chose Y over Z)
- Updated `/.github/docs/ROADMAP.md` (Phase X checkboxes marked complete)
```

**If you notice outdated info DURING work, SAY:**
```
⚠️ Note: `/.github/docs/project-management/agent-context/01-SESSION-CONTEXT.md` shows Phase X as current, 
but we're actually on Phase Y. I'll update this after current task.
```

**At START of session, if context seems stale, SAY:**
```
⚠️ Context files last updated: Dec 13, 2025
Current date: Dec 14, 2025
Checking if updates needed...
```

### Context Update Protocol

**After completing ANY of these:**
1. Major feature implementation
2. Phase completion
3. Architectural decision
4. Bug discovery or fix
5. Technical debt identification

**You MUST:**
1. Update the relevant context file(s)
2. Inform the user which files were updated
3. Summarize what changed

**Example Update Message:**
```
✅ Work complete. Updated context:
- `/.github/docs/project-management/agent-context/01-SESSION-CONTEXT.md`: Marked Swagger documentation as complete
- `/.github/docs/project-management/agent-context/03-TECHNICAL-DEBT.md`: Added BUG-004 (health endpoint issue)
- `/.github/docs/ROADMAP.md`: Updated Phase 10 progress
```

### Verifying Context Accuracy

**Before major work, verify:**
- Does `01-SESSION-CONTEXT.md` → "Current Phase" match reality?
- Does `ROADMAP.md` show correct completion status?
- Are there completed items not marked as done?

**If mismatch found:**
1. Update the files
2. Inform user: "⚠️ Context was outdated, I've updated it"
3. Continue work

### Quick Context Check Commands

**When starting work, mentally verify:**
```
☐ Current phase per context files: _____ (matches ROADMAP.md?)
☐ What was last completed: _____ (matches 01-SESSION-CONTEXT.md?)
☐ What's next priority: _____ (clear from context?)
☐ Any known blockers: _____ (check 03-TECHNICAL-DEBT.md)
```

If ANY checkbox uncertain → READ THE CONTEXT FILES

---

## Context-Driven Development Rules

1. **Context First, Code Second**: Always understand WHERE you are before doing WHAT
2. **Document As You Go**: Update context files immediately after significant work
3. **Alert Outdated Info**: Tell user when you find stale context
4. **Never Assume**: If unsure, read context files - don't guess
5. **Keep It Current**: Treat context files as living documentation, not static archives

---

## Essential Project Documentation Reference

### Core Context Files (Priority Order)

**1. `/.github/docs/project-management/agent-context/00-START-HERE.md`** ⭐ **READ THIS FIRST**
- Quick project overview and orientation
- Current status and priorities
- Common commands and workflows
- How to verify everything works
- **Use when**: Starting any new session

**2. `/.github/docs/project-management/agent-context/01-SESSION-CONTEXT.md`**
- Detailed current project state
- What phase we're on
- What was just completed
- What's currently running
- What's next to work on
- **Use when**: Need to understand current state in detail

**3. `/.github/docs/project-management/agent-context/02-DECISION-HISTORY.md`**
- Why architectural decisions were made
- Technology choices and rationale
- Rejected alternatives
- Lessons learned
- **Use when**: Understanding why something is built a certain way

**4. `/.github/docs/project-management/agent-context/03-TECHNICAL-DEBT.md`**
- Known bugs and issues
- Technical debt items (high/medium/low priority)
- Security concerns
- Performance issues
- **Use when**: Planning what to fix or knowing limitations

**5. `/.github/docs/ROADMAP.md`**
- All 10 development phases
- Feature roadmap with checkboxes
- Business model and vision
- What's complete, what's pending, what's skipped
- **Use when**: Understanding overall project structure and progress

### Technical Documentation

**6. `/.github/docs/technical/platform-documentations/`** (9 comprehensive guides)
- `01-API-DOCUMENTATION.md` - Complete REST API reference
- `02-MOBILE-SDK-DOCUMENTATION.md` - Mobile SDK integration
- `03-BUSINESS-ONBOARDING-GUIDE.md` - How businesses join platform
- `04-DEPLOYMENT-GUIDE.md` - Production deployment instructions
- `05-MONITORING-ALERTING-GUIDE.md` - Operational monitoring
- `06-PERFORMANCE-OPTIMIZATION-GUIDE.md` - Performance tuning
- `07-LOAD-TESTING-GUIDE.md` - Testing methodology
- `08-BACKUP-DISASTER-RECOVERY-GUIDE.md` - DR procedures
- `README.md` - Documentation index
- **Use when**: Need technical implementation details

**7. `/feedback-gamification-platform/SWAGGER_ENHANCEMENTS.md`**
- Recent Swagger/OpenAPI work details
- What was enhanced in API documentation
- **Use when**: Working on API documentation

### When to Consult Which File

| Situation | Read This File |
|-----------|---------------|
| New session, zero context | `/.github/docs/project-management/agent-context/00-START-HERE.md` |
| What phase are we on? | `/.github/docs/project-management/agent-context/01-SESSION-CONTEXT.md` |
| What should I work on next? | `/.github/docs/project-management/agent-context/01-SESSION-CONTEXT.md` → "What's Next" |
| Why was X built this way? | `/.github/docs/project-management/agent-context/02-DECISION-HISTORY.md` |
| What's broken or incomplete? | `/.github/docs/project-management/agent-context/03-TECHNICAL-DEBT.md` |
| What features exist? | `/.github/docs/ROADMAP.md` |
| How does API work? | `/.github/docs/technical/platform-documentations/01-API-DOCUMENTATION.md` |
| How to deploy? | `/.github/docs/technical/platform-documentations/04-DEPLOYMENT-GUIDE.md` |
| Performance optimization needed? | `/.github/docs/technical/platform-documentations/06-PERFORMANCE-OPTIMIZATION-GUIDE.md` |
| Need to understand business logic? | Code + comments |

### File Update Responsibility Matrix

| File | Update Frequency | Your Responsibility |
|------|-----------------|---------------------|
| `01-SESSION-CONTEXT.md` | After major milestones | ✅ YES - Update immediately |
| `02-DECISION-HISTORY.md` | When decisions made | ✅ YES - Document decisions |
| `03-TECHNICAL-DEBT.md` | When bugs/debt found | ✅ YES - Track issues |
| `ROADMAP.md` | Phase completion | ✅ YES - Update checkboxes |
| `platform-documentations/*` | Feature changes | ⚠️ SOMETIMES - Major API changes |
| Code comments | While coding | ✅ YES - Always document why |

---

## Mandatory Post-Guide Step: Tech Debt Update

**After completing EVERY guide build, you MUST:**

1. **Update `.github/docs/guide/TECH-DEBT-AND-TESTING.md`** with:
   - Any new tech debts introduced (shortcuts, TODOs, known limitations)
   - Any new known issues discovered
   - Updated test coverage summary (suites, test count, pass count)
   - Mark any previously-pending tests as implemented if covered
2. This is NOT optional. Skipping this step = failing the guide.
3. Each guide's "Tech Debt Introduced" section lists debts to track — add them.

**Why:** Tech debt compounds silently. If it's not tracked, it's forgotten. Every guide that introduces a shortcut must document it here so future guides can address it.
