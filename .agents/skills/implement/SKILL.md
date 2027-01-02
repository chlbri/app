---
name: implement
description:
  Implement a plan from `.agents/plans/` — the whole plan or only the part named in
  the prompt — by executing its checkbox actions, and update the plan file to reflect
  the actions taken (ticked boxes, deviations, notes, remaining work).
---

# Implement

Execute an existing plan from `.agents/plans/` and keep the plan file in sync with
what was actually done.

## Usage

1. Invoke `implement` with a plan reference: `#NN`, a plan file path, or a scope
   ("implement Phase A of #03", "implement steps 5 and 6 of plan 03").
2. The skill implements the requested scope and updates the plan checkboxes and notes
   for the actions it performed. The plan file is the only documentation it edits.

## Rules

1. **Resolve the target plan first** — for `#NN` (or `NN`), list `.agents/plans/` and
   match `.agents/plans/NN-*.md` (also considering a done file named
   `#(done) NN-*.md`); for an explicit path, read it. If no plan is given or several
   match, ask the user before touching anything.
2. **Never run a done plan** — a plan is done when its file name starts with
   `#(done) ` (e.g. `.agents/plans/#(done) 03-<slug>.md`) or its checkboxes are all
   ticked. If the resolved plan is done, do not implement anything, rename nothing,
   and stop: tell the user the plan is already `#(done)` and cannot be run again.
3. **Implement only the requested scope** — a whole plan when none is specified, or
   exactly the named part (`Phase A`, `Step 5`, `P0`, a list of steps) when the
   prompt narrows it. Do not start steps the prompt excluded.
4. **Keep the plan file in sync** — tick `- [ ] #<id>` → `- [x] #<id>` only after the
   action is actually applied and its verification ran. Never change or remove an
   action id, never tick unverified work, and never delete unstarted checkboxes.
5. **Record deviations in the plan** — if a step cannot be applied as written (wrong
   line, different file, better approach, blocker), keep the original checkbox, tick
   it only if the intent is fulfilled, and add a `Deviation:` or `Notes:` bullet
   under that step explaining what changed and why, citing the action ids concerned.
   If blocked, leave the box open and add a `Blocked:` bullet with the reason and the
   id.
6. **Respect the plan's Assumptions and Out of scope** — do not silently pick another
   option; if an assumption is wrong, update the plan's Assumptions or deviation note
   and explain it in the final message.
7. **Re-inspect before changing** — read the current file and line first; line links
   in the plan may have shifted since the plan was written. Apply changes at the
   current location and fix the plan's line link if it moved.
8. **Follow repository conventions** — match the style of the code you touch; use the
   project's own toolchain (read the available formatting, linting and check commands
   from its `package.json` scripts or toolchain config) and its test, documentation
   and i18n conventions as found in the repository.
9. **Validate each step** — run the step's `Verify` checks when feasible; at the end
   run the plan's `Validation` commands or the closest scoped equivalents. Report
   failing commands and errors honestly; never claim validation you did not run.
10. **Mark the plan done** — when every requirement of the plan is fulfilled (all
    action and verification checkboxes ticked, or the remaining unchecked boxes are
    explicitly out of scope and noted), rename the plan file to prefix its name with
    `#(done) `: `.agents/plans/NN-<slug>.md` → `.agents/plans/#(done) NN-<slug>.md`.
    Do this only when the whole plan is done — never for a partial or scoped run, and
    never just because the requested scope is finished. A renamed `#(done)` plan is
    final and is never run by `implement` again.
11. **Do not commit or branch** unless the user explicitly asks.

## Workflow

1. Read the plan file in full and determine the requested scope. If the plan is
   already done (file name prefixed `#(done)`), stop here and report it.
2. Build the working checklist: the scoped steps and their `- [ ]` actions. Tell the
   user which steps/checkboxes will be implemented.
3. For each step in order:
   - inspect the linked files at their current lines;
   - apply the actions (tick each box in the plan file as it completes);
   - run the step's `Verify` checks;
   - add `Notes:` (what changed, which files) and, when needed, `Deviation:` bullets
     under the step.
4. Update the plan headings with a per-step status when useful:
   `- **Status**: done | partial | blocked | skipped`.
5. When the whole plan is complete, mark it done per rule 10 (rename the file with
   the `#(done) ` prefix).
6. Finish with a short report: plan path (and new done path when renamed), completed
   steps/checkboxes, remaining unchecked boxes, validation commands run and their
   result, and any deviations.

## Plan update format

Ticking an action:

```markdown
- [x] #V1StGXR8_Z5jdHi6B-myTqP Add `'path/to/entry'` to `<config key>` at
      `config.ts:265-279`.
```

Recording a deviation or note under the step, after its `Verify` list:

```markdown
- **Notes**:
  - Edited `config.ts` (projects list) and `<other file>` (`name: '<project>'`); the
    affected tests now run under `<test command>`.
- **Deviation**: the project failed collection in test mode, so the guard was
  extended to skip the heavy plugins.
```

For a blocked action, leave the box open and add:

```markdown
- **Blocked**: `<package>` typecheck fails on `<...>`; awaiting decision.
```

## Partial implementation

When the prompt scopes the work (for example "Phase A of #03", "Step 5 only", or a
list of action ids such as `#V1StGXR8_Z5jdHi6B-myTqP`):

- implement and tick only the checkboxes in that scope (a named id selects exactly
  that checkbox);
- leave every other checkbox as `- [ ]`;
- keep every `#<id>` untouched — a ticked box stays `- [x] #<id>`;
- add a `- **Progress**: <done>/<total> checkboxes in scope completed` bullet at the
  top of each partially implemented step (or in the plan's Goal/Context if the scope
  spans whole steps), so a later run can resume from the remaining boxes.

## Output

- The code/config changes for the requested scope.
- The updated plan file at `.agents/plans/NN-<slug>.md` (ticked boxes, notes,
  deviations, remaining work), renamed to `.agents/plans/#(done) NN-<slug>.md` once
  the whole plan is complete.
- A concise final message summarizing the changes, the validation run, and what is
  still unchecked.

## Done plans

A plan whose file name starts with `#(done) ` is finished and must never be run by
`implement` again. Resolution of `#NN` may find both `NN-<slug>.md` and
`#(done) NN-<slug>.md`: if only the `#(done)` file exists, report that the plan is
already done instead of implementing it.

## When to use

- The user says "implement plan 03", "implement #03", "apply plan 03".
- The user names part of a plan: "implement Phase A", "implement step 5 of #03",
  "implement the P0 items of plan 03".
- After `create-plan` produced a plan that is ready to be executed.
