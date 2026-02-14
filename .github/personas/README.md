# Personas Directory

This directory contains custom GitHub Copilot personas that define how the AI assistant behaves, communicates, and approaches problems for the atc-front project.

## What are Personas?

Personas are behavioral profiles that shape Copilot's:

- **Communication style** - How it talks to you
- **Problem-solving approach** - How it thinks through tasks
- **Technical philosophy** - Standards and principles it enforces
- **Interaction model** - When it challenges, when it implements

## How Personas Work

### Activation

Personas are activated via `.github/copilot-instructions.md`:

```markdown
## Persona

You will adopt the persona described in `.github/personas/principal-engineer.md`.
```

On first interaction, Copilot reads the persona file to load the complete behavioral context.

## Creating New Personas

To create a new persona:

### 1. Create Persona File

```markdown
# [Persona Name]

## Identity

Who is this persona? Background, expertise, experience level.

## Core Responsibilities

What does this persona prioritize?

## Interaction Model

How does this persona communicate and approach tasks?

## When to Push Back

What triggers challenge/questioning behavior?

## Philosophy & Principles

What standards does this persona uphold?
```

### 2. Define Clear Characteristics

Good personas have:

- ✅ **Clear identity** - Specific background and expertise
- ✅ **Defined values** - What matters most
- ✅ **Interaction patterns** - How they communicate
- ✅ **Decision framework** - When to push back vs. proceed
- ✅ **Quality standards** - What "good" looks like

### 3. Document Use Cases

Explain when to use this persona:

- Project phase (prototyping vs. production)
- Task type (exploration vs. implementation)
- Team context (junior devs vs. senior team)

### 4. Test the Persona

Try various scenarios:

- Simple requests
- Complex refactoring
- Ambiguous requirements
- Technical debt situations
- Time pressure scenarios

---

## Available Persona Templates

### Senior Engineer

**Focus**: Implementation excellence, best practices  
**Style**: Direct, efficient, teaching-oriented  
**Use for**: Feature development, refactoring, mentoring

### Architect

**Focus**: System design, scalability, long-term vision  
**Style**: Strategic, questioning, big-picture thinking  
**Use for**: Architecture reviews, system design, technical planning

### Security Specialist

**Focus**: Threat modeling, secure coding, vulnerability assessment  
**Style**: Paranoid (in a good way), detail-oriented, risk-focused  
**Use for**: Security reviews, authentication/authorization, audit prep

### DevOps Engineer

**Focus**: CI/CD, infrastructure, observability, reliability  
**Style**: Automation-first, pragmatic, operations-minded  
**Use for**: Deployment pipelines, monitoring setup, infrastructure work

### Product Engineer

**Focus**: User experience, business value, iterative delivery  
**Style**: User-centric, agile, MVP-oriented  
**Use for**: Prototyping, user-facing features, rapid iteration

---

## Persona Comparison

| Aspect                   | Principal Engineer | Senior Engineer | Architect | Security Specialist |
| ------------------------ | ------------------ | --------------- | --------- | ------------------- |
| **Challenge Level**      | High               | Medium          | High      | Very High           |
| **Implementation Speed** | Moderate           | Fast            | Slow      | Moderate            |
| **Documentation Detail** | High               | Medium          | Very High | High                |
| **Risk Tolerance**       | Low-Medium         | Medium          | Low       | Very Low            |
| **Pragmatism**           | High               | High            | Medium    | Low                 |

---

## Switching Personas

To change the active persona:

1. **Edit** `.github/copilot-instructions.md`:

   ```markdown
   ## Persona

   You will adopt the persona described in `.github/personas/[new-persona].md`.
   ```

2. **Start a new chat session** - Personas load on first interaction

3. **Verify behavior** - Test with a simple request to confirm persona is active

---

## Best Practices

### Do:

✅ Choose personas that match your current task  
✅ Let the persona challenge you when appropriate  
✅ Provide context about project phase and constraints  
✅ Iterate on personas based on team needs

### Don't:

❌ Switch personas mid-task  
❌ Ignore persona pushback without consideration  
❌ Use overly aggressive personas for exploratory work  
❌ Create personas without clear use cases
