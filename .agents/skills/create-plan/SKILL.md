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
5. **Link the concerned lines** — every file cited for a remark or for an action
   carries a relative markdown link to the exact line or range (see
   [Link format](#link-format)).
6. **Checkbox actions with stable ids** — every actionable item inside a step is a
   `- [ ] #<id>` checkbox bullet, where `<id>` is a unique 24-character nanoid-style
   token, so the `implement` skill can tick and reference it as work completes (see
   [Action ids](#action-ids) and [Step format](#step-format)).
7. **Ask only blocking questions** — if the prompt is ambiguous, ask the minimum
   questions needed; otherwise list assumptions in the plan.
8. **Plan, do not implement** — write the steps for a later run to execute; never
   apply the change itself.

## Plan format

The plan always starts with a numbered title heading:

```markdown
#01 => Add retry to the scheduler
```

1. **Goal** — one or two sentences restating the prompt.
2. **Context** — relevant files, symbols, and constraints discovered, each with a
   line link (`[path:line](../../path#Lline)`) for the concerned remark.
3. **Assumptions** — explicit assumptions or open questions.
4. **Steps** — numbered, small, independently verifiable, using the
   [step format](#step-format): files to touch (or create), checkbox actions, why it
   is needed, checkbox verification.
5. **Validation** — checkbox list (each with an id) of commands to run after
   implementation. Use the project's own validation commands, read from the closest
   `package.json` scripts or toolchain config (e.g. its check and test commands);
   never hardcode a specific toolchain.
6. **Risks & rollback** — what could break and how to revert.
7. **Out of scope** — what the plan deliberately excludes.

## Step format

Each step is a heading followed by these bullets; every action and verification is a
`- [ ]` checkbox bullet:

```markdown
#### Step 1 — <title>

- **Files**: [README.md:8](../../README.md#L8), `new/file.ts` (create)
- **Actions**:
  - [ ] #V1StGXR8_Z5jdHi6B-myTqP <concrete change, linked to the concerned line>
  - [ ] #9bF2tR4kLm0pQx7sNc3VwBa <next concrete change>
- **Why**: <why the step is needed>
- **Verify**:
  - [ ] #Kj8mPq2Wx5Yz7Ab1Cd3EfGh <command or check, with expected result>
```

- Action checkboxes describe what to do and, when the concern points at an existing
  line, link to it. New files that do not exist yet are named in inline code.
- Every checkbox (actions, step verification, plan validation) starts with its
  `#<id>` per [Action ids](#action-ids).
- Files and remarks in **Context** also link to the exact lines they concern.
- The plan is consumed by the `implement` skill, which ticks the `- [ ]` boxes and
  adds notes/deviation bullets under the step it executed. Keep the boxes tickable
  and do not pre-tick them.

## Action ids

Every checkbox bullet starts with a stable id: `#` followed by 24 characters from the
nanoid alphabet (`A-Za-z0-9_-`).

- Generate one id per checkbox with a cryptographically random source, unique within
  the plan. For example:
  `node -e "console.log(require('crypto').randomBytes(18).toString('base64url'))"`
  produces 24 URL-safe characters (18 bytes → 24 base64url chars).
- Format: `- [ ] #<id> <action text>`. The id is part of the checkbox bullet, never
  inside the linked text.
- Ids are immutable: ticking changes `- [ ]` to `- [x]` and keeps the same id; a
  rewritten action keeps its id; a plan never reuses an id or renumbers ids.
- The `implement` skill references ids in its notes, progress markers and partial
  runs (e.g. "implement #V1StGXR8_Z5jdHi6B-myTqP").

## Link format

Link lines from the plan file with relative markdown links and GitHub-style line
anchors, so the plan stays portable and every remark points at the exact code:

- Single line: `[README.md:8](../../README.md#L8)`.
- Range: `[path/to/config.ts:265-279](../../path/to/config.ts#L265-L279)`.
- Line list: `[file.ts:79,189](../../src/%28group%29/file.ts#L79)` (link to the first
  line and name the others in the label).
- Paths are relative to the plan file (`.agents/plans/` → prefix `../../`).
- Percent-encode parentheses and other URL-significant characters in the path
  (`(group)` → `%28group%29`).
- Get real line numbers from `grep -n`/`read_file`; never guess them. If a remark
  concerns a symbol, link its declaration or the first concerned line.
- A line link belongs wherever the file is cited: **Context** remarks, each step's
  **Files** list, and the action/verification bullets that change or check it.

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
