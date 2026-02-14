# Judge Skill

## Purpose

This skill provides comprehensive technical review and assessment of files, directories, or architectural patterns in the codebase. Reviews are saved as dated artifacts for historical tracking and continuous improvement monitoring.

## Trigger

When the user types `/judge` followed by what they want reviewed.

Examples:

- `/judge src/components/Modal`
- `/judge the API layer`
- `/judge our state management approach`

## Review Process

### Step 1: Clarify Scope

If the user's request is ambiguous, ask clarifying questions:

1. **What to judge** - Specific file, directory, architectural pattern, or concept?
2. **Focus areas** - Are there specific concerns? (performance, security, maintainability, etc.)
3. **Context** - Is this for refactoring, code review, or general assessment?

### Step 2: Gather Context

Before judging, collect comprehensive context:

- Read the target file(s) completely
- Check related files (imports, usages, tests)
- Identify patterns across the codebase
- Look for existing similar implementations
- Review relevant configuration files

### Step 3: Perform Assessment

Analyze across multiple dimensions:

#### 1. **Architectural Assessment**

- Does it follow project patterns and conventions?
- Is it in the right place in the directory structure?
- Does it violate separation of concerns?
- SOLID principles adherence
- Are there existing similar implementations that should be consolidated?

#### 2. **Code Quality Analysis**

- **Type Safety**: Missing types, `any` usage, proper TypeScript patterns
- **Error Handling**: Try/catch blocks, edge cases, input validation
- **Readability**: Naming, abstraction levels, complexity (cyclomatic)
- **Performance**: Inefficient algorithms, unnecessary re-renders, memory leaks
- **Security**: XSS vulnerabilities, injection risks, auth/authz checks

#### 3. **Best Practices Check**

- DRY violations (duplicated logic)
- Magic numbers or hardcoded values
- Proper async/await usage
- Framework-specific patterns (React hooks rules, Next.js conventions)
- Proper dependency management

#### 4. **Testing Considerations**

- Is this code testable?
- Are there obvious test cases missing?
- Does it have side effects that complicate testing?

#### 5. **Maintainability**

- Will this be easy to modify in 6 months?
- Is the code self-documenting?
- Are complex sections commented?
- Technical debt indicators

### Step 4: Structure Findings

Organize the review into clear categories:

#### 🔴 **Critical Issues** (Must Fix)

- Security vulnerabilities
- Bugs or logic errors
- Major architectural violations
- Data integrity risks
- Breaking changes without migration paths

#### 🟡 **Improvements** (Should Fix)

- Technical debt
- Maintainability concerns
- Performance bottlenecks
- Inconsistencies with codebase patterns
- Missing error handling

#### 🟢 **Suggestions** (Nice to Have)

- Optimizations
- Alternative approaches
- Refactoring opportunities
- Future-proofing considerations

#### ✅ **Strengths** (What's Done Well)

- Good patterns worth replicating
- Clever solutions
- Well-structured code
- Comprehensive coverage

### Step 5: Provide Actionable Recommendations

For each issue identified:

1. **Explain the "why"** - Don't just point out problems, explain the impact
2. **Provide specific solutions** - Include code examples when helpful
3. **Estimate effort** - Quick fix, moderate refactor, or major rework?
4. **Prioritize** - What should be addressed first?

### Step 6: Include Context & Tradeoffs

- Acknowledge when "good enough" is appropriate
- Present alternative approaches with pros/cons
- Consider business constraints vs. ideal solutions
- Suggest incremental improvement paths

## Output Format

The review should be comprehensive and include:

1. **Executive Summary** - 2-3 sentence overview of the assessment
2. **Scope** - What was reviewed
3. **Overall Grade** - Letter grade (A-F) with justification
4. **Findings by Category** - Critical, Improvements, Suggestions, Strengths
5. **Recommendations** - Prioritized action items
6. **Questions for the Team** - Things to discuss or clarify
7. **Reference Links** - Relevant docs, patterns, or examples in the codebase

## File Naming Convention

Save all judge outputs to: `.github/generated/judge_<YYYY-MM-DD>_<subject>.md`

Where:

- `<YYYY-MM-DD>` is the current date (e.g., `2025-11-05`)
- `<subject>` is a kebab-case description of what was judged (e.g., `modal-component`, `api-layer`, `state-management`)

Examples:

- `.github/generated/judge_2025-11-05_modal-component.md`
- `.github/generated/judge_2025-11-05_api-layer-architecture.md`
- `.github/generated/judge_2025-11-05_dashboard-page.md`

## Implementation Steps

1. **Clarify scope** with user if needed
2. **Gather comprehensive context** using available tools
3. **Perform multi-dimensional analysis** as outlined above
4. **Structure findings** in the output format
5. **Save to file** in `.github/generated/` with proper naming
6. **Confirm to user** that the review is complete and where it's saved

## Example Scenarios

### Judging a Component

```markdown
# Component Review: Modal Component

**Date**: 2025-11-05
**Scope**: `src/components/Modal/`
**Grade**: B+

## Executive Summary

The Modal component is well-structured with good TypeScript typing, but has accessibility gaps and inconsistent state management patterns that should be addressed.

[... detailed findings follow ...]
```

### Judging Architecture

```markdown
# Architecture Review: API Layer

**Date**: 2025-11-05
**Scope**: `src/api/` directory structure and patterns
**Grade**: B-

## Executive Summary

The API layer shows mixed organization patterns with both feature-based folders and loose files at the root. Error handling is inconsistent, and there's no centralized API client configuration.

[... detailed findings follow ...]
```

## Notes

- Reviews should be **honest but constructive**
- Focus on **actionable feedback** over abstract criticism
- **Acknowledge good work** - positive reinforcement matters
- Consider **business context** - not every codebase needs to be perfect
- Track **patterns over time** - are issues systemic or isolated?
