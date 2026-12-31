---
name: create-plan
description:
  Create an actionable, step-by-step plan from a user prompt without touching the
  workspace. Applies the no-touch policy, investigates read-only, and returns the
  plan in the chat response.
---

# Create Plan

Turn a user prompt into an actionable plan while leaving every workspace file
untouched.

## Usage

1. Invoke `create-plan` with the prompt or goal to plan.
2. The skill applies [`no-touch`](../no-touch/SKILL.md) for the whole run.

## Rules

1. **Load `no-touch` first** — follow `.agents/skills/no-touch/SKILL.md` for the
   entire run.
2. **Read-only only** — inspect files (`read_file`, `grep`, `list_directory`) and run
   only non-mutating commands. Never create, edit, move, or delete workspace files.
3. **Ground every step** — cite the real files, symbols, and commands found in the
   repository. Do not invent paths.
4. **Ask only blocking questions** — if the prompt is ambiguous, ask the minimum
   questions needed; otherwise list assumptions in the plan.
5. **Plan, do not implement** — deliver steps for the user (or a later run) to
   execute.

## Plan format

The plan always starts with a numbered title heading:

```markdown
#01 => Add retry to the scheduler
```

1. **Goal** — one or two sentences restating the prompt.
2. **Context** — relevant files, symbols, and constraints discovered.
3. **Assumptions** — explicit assumptions or open questions.
4. **Steps** — numbered, small, independently verifiable. Each step lists:
   - files to touch (or create)
   - the concrete change
   - why it is needed
   - how to verify it
5. **Validation** — commands to run after implementation (e.g. `vp check`, `vp test`,
   or the closest `package.json` scripts).
6. **Risks & rollback** — what could break and how to revert.
7. **Out of scope** — what the plan deliberately excludes.

## Numbering

Every plan is numbered sequentially and renders as `#NN => <Plan Title>`.

- Read `.agents/plans/` with `list_directory` (read-only) and pick the next number:
  `max existing NN + 1`, starting at `01` when the folder has no numbered plan.
- Zero-pad the number to two digits: `#01`, `#02`, …, `#10`, `#11`.
- The same `NN` is used for the file name and the heading: file
  `.agents/plans/NN-<slug>.md` containing `#NN => <Plan Title>` as its first line.
- Never reuse or renumber an existing plan file.

## Output

- Return the plan in the chat response as markdown, starting with the
  `#NN => <Plan Title>` heading.
- Only write the plan to `.agents/plans/NN-<slug>.md` when the user explicitly asks
  to save it; that file must be new and must not overwrite an existing file.

## When to use

- Before implementing a non-trivial change when the user wants a reviewable plan
  first
- When the user asks "what would you do" or "draft a plan"
- When `no-touch` forbids making the change directly
