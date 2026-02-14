# Skills Directory

This directory contains custom GitHub Copilot skills that extend AI assistant capabilities for the atc-front project.

## What are Skills?

Skills are specialized workflows that Copilot can execute when triggered by specific commands. Each skill has:

- **Trigger command** - How to activate it (e.g., `/add-page`, `/judge`)
- **Purpose** - What problem it solves
- **Process** - Step-by-step instructions for execution
- **Output** - What artifacts are created

## Creating New Skills

To add a new skill:

1. **Create skill documentation** in this directory:

   ```
   .github/skills/your-skill-name.md
   ```

2. **Document the skill** with clear sections:

   - Purpose
   - Trigger (command)
   - Required information to gather
   - Implementation steps
   - Output format
   - Examples

3. **Register in copilot-instructions.md**:

   ```markdown
   ### /your-skill-name

   **Trigger**: `/your-skill-name` command
   **Purpose**: Brief description
   **Documentation**: `.github/skills/your-skill-name.md`
   **What it does**: What the skill accomplishes
   ```

4. **Test the skill** to ensure it works as expected

## Skill Development Guidelines

### Good Skills Are:

✅ **Specific** - Solve one problem well  
✅ **Repeatable** - Same inputs → consistent outputs  
✅ **Documented** - Clear instructions and examples  
✅ **Actionable** - Result in concrete artifacts  
✅ **Validated** - Include error handling and edge cases

### Avoid:

❌ Overly broad skills that do too much  
❌ Skills that duplicate existing tools  
❌ Skills without clear trigger commands  
❌ Skills that require manual intervention mid-process

## Skill Template

```markdown
# Skill Name

## Purpose

Clear one-sentence description of what problem this solves.

## Trigger

When the user types `/command-name` or requests [specific action].

## Required Information to Gather

List of questions to ask the user before proceeding.

## Implementation Steps

1. Step one
2. Step two
3. ...

## Output Format

Description of what artifacts are created and where.

## Examples

Concrete examples of skill usage and results.
```

## Usage Tips

1. **Be specific** - The more context you provide, the better the output
2. **Review outputs** - Skills generate code; always review before committing
3. **Iterate** - If output isn't perfect, provide feedback and re-run
4. **Combine skills** - Use multiple skills in sequence for complex tasks

## Reference for building new skills:

- [Skills Creation Guide](https://github.com/obra/superpowers/blob/main/skills/writing-skills/anthropic-best-practices.md)
- [Persuasion Design](https://github.com/obra/superpowers/blob/main/skills/writing-skills/persuasion-principles.md)
