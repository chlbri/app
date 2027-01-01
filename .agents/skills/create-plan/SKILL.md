---
name: create-plan
description:
  Create an actionable, step-by-step plan from a user prompt and write it as a new
  file in `.agents/plans/`. Investigates read-only and produces only the plan to be
  implemented, as that single file.
---

# Create Plan

Turn a user prompt into an actionable plan and write it to a new file in
`.agents/plans/`.

## Usage

1. Invoke `create-plan` with the prompt or goal to plan.
2. The skill investigates read-only and writes the plan to
   `.agents/plans/NN-<slug>.md`, which is the only output it produces.

## Rules

1. **Write the plan file only** — creating `.agents/plans/NN-<slug>.md` is the only
   workspace change allowed. Never edit, move, or delete any other file, and never
   create scratch, temporary, or extra files.
2. **Read-only investigation** — inspect files (`read_file`, `grep`,
   `list_directory`) and run only non-mutating commands.
3. **Only the plan to implement** — the plan file contains only the plan that will be
   implemented: no commentary, no scratch notes, no alternatives that will not be
   applied.
4. **Ground every step** — cite the real files, symbols, and commands found in the
   repository. Do not invent paths.
5. **Ask only blocking questions** — if the prompt is ambiguous, ask the minimum
   questions needed; otherwise list assumptions in the plan.
6. **Plan, do not implement** — write the steps for a later run to execute; never
   apply the change itself.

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

- Always write the plan to the new file `.agents/plans/NN-<slug>.md`; that file must
  not overwrite an existing file.
- The plan file is the only output: do not write any other file, and do not repeat
  the full plan in the chat response — only confirm the created path.

## When to use

- Before implementing a non-trivial change when the user wants a reviewable plan
  first
- When the user asks "what would you do" or "draft a plan"
