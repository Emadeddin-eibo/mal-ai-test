# Global Context Directory

This directory contains reference documentation that should be automatically consulted by AI assistants when relevant to the task at hand, **without requiring explicit user requests**.

## Purpose

Global context files serve as the "memory" and "standards" for the project—documenting decisions, patterns, and guidelines that should inform every relevant task. These files are:

- **Always available**: Any AI assistant can reference them when needed
- **Automatically used**: Triggered by task context, not user commands
- **Single source of truth**: Authoritative reference for their domain
- **Living documents**: Updated as the project evolves

## When to Use Global Context

### For AI Assistants

**Automatic Reference Scenarios:**

1. **Design System** (`.github/global-context/design-system.md`)

   - Creating or modifying UI components
   - Adding pages with visual elements
   - Implementing styling or theming
   - Working with colors, typography, spacing, design tokens
   - Building forms, buttons, cards, or other UI elements

2. **Future Context Files** (examples of what might be added):
   - API conventions and standards
   - Database schema and patterns
   - Security and authentication guidelines
   - Testing strategies and patterns
   - Performance optimization standards
   - Deployment and infrastructure conventions

**How to Reference:**

```
1. Check if relevant global-context file exists
2. If exists → Read it before starting implementation
3. Apply standards to your work
4. If standards don't cover your case → Propose addition
5. If standards conflict with request → Clarify with user
```

**Do NOT Reference When:**

- Task is outside the domain (e.g., don't read design system for pure backend work)
- File doesn't exist yet
- User explicitly requests deviation from standards

### For Human Developers

**When to Create New Global Context:**

Add a new file when you have:

- Standards that apply across many features/components
- Decisions that need to be consistently applied
- Reference material used repeatedly
- Architectural patterns that should be followed
- Domain knowledge that informs implementation

**When NOT to Create Global Context:**

Avoid creating files for:

- One-off decisions or implementations
- Highly specific component documentation
- Temporary or experimental approaches
- Information that belongs in code comments
- Team process docs (use `.github/workflows/` or wiki instead)

## Current Global Context Files

### `design-system.md`

**Domain**: UI/UX Implementation  
**When to Reference**: Any visual/styling work  
**Created by**: `/create-design-system` skill  
**Contains**:

- Color palette and semantic colors
- Typography system
- Spacing and layout standards
- Component specifications
- Accessibility guidelines
- Usage examples and code integration

**Status**: [Will be created on first use]

## File Naming Conventions

- Use kebab-case: `design-system.md`, `api-conventions.md`
- Be descriptive but concise
- Use `.md` format for human readability
- Can supplement with code files if needed (e.g., `design-tokens.ts`)

## Maintenance

### Updating Global Context

**When to Update:**

- Standards evolve or improve
- New patterns are established
- Old patterns are deprecated
- Inconsistencies are discovered
- New technologies are adopted

**How to Update:**

1. Edit the relevant `.md` file directly, OR
2. Re-run the creation skill (e.g., `/create-design-system`), OR
3. Ask AI assistant to update specific sections

**Versioning:**

- Include version number in file if appropriate
- Document "Last Updated" date
- Note breaking changes prominently
- Keep change log for major updates

### Quality Standards

Global context files should be:

✅ **Comprehensive** - Cover the full domain
✅ **Concise** - Dense, scannable format (avoid verbose prose)
✅ **Authoritative** - The definitive reference
✅ **Accessible** - Clear examples and usage guidelines
✅ **Maintained** - Kept up-to-date with project evolution
✅ **Context-aware** - 500-1000 lines max (fit in AI context window)

❌ **Avoid:**

- Documenting every edge case (link to detailed docs instead)
- Duplicating information available elsewhere
- Creating files that won't be referenced repeatedly
- Over-engineering for hypothetical future needs

## Integration with Skills

Skills can:

- **Generate** global context (e.g., `/create-design-system`)
- **Reference** global context automatically (e.g., `/add-page` checks design system)
- **Update** global context (propose or apply changes)
- **Validate against** global context (check compliance)

## Future Expansion Ideas

Potential global context files as the project grows:

- `api-conventions.md` - REST/GraphQL standards, error handling, response formats
- `database-patterns.md` - Schema conventions, query patterns, migration standards
- `security-guidelines.md` - Authentication, authorization, data protection
- `testing-standards.md` - Test organization, coverage requirements, patterns
- `performance-budgets.md` - Load time targets, optimization strategies
- `accessibility-compliance.md` - WCAG requirements, testing procedures
- `internationalization.md` - i18n patterns, locale handling, string management
- `error-handling.md` - Error codes, user messaging, logging standards

## Questions?

**"Should X be in global-context?"**

- Is it referenced across multiple features? → Probably yes
- Is it a one-time thing? → Probably no
- Does it establish a pattern/standard? → Yes
- Is it implementation detail? → Probably no

**"When should AI assistants read these files?"**

- Automatically when the task domain matches the file's domain
- Never when explicitly working outside that domain
- When user asks questions about that domain

**"What if global context conflicts with user request?"**

- AI should flag the conflict
- Ask user: "Follow standard or deviate?"
- Document deviation if intentional

---

**Remember**: Global context exists to prevent reinventing decisions and ensure consistency. Use it, maintain it, expand it as the project grows.
