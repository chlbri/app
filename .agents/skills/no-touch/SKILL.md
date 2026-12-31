---
name: no-touch
description:
  Strongly enforces a read-only, no-modification policy on all workspace code and
  configuration files. Strictly prohibits modifying existing files while allowing
  temporary scratch files if necessary.
---

# No-Touch Skill Policy

This skill enforces a **strict non-destructive / read-only policy** for all workspace
files.

## Core Rules & Constraints

1. **NEVER Modify Existing Files**:
   - Do NOT use file modification tools (`edit_file`, `write_file`, etc.) on existing
     source, configuration, documentation, or asset files.
   - Do NOT overwrite existing workspace files.
   - Preserve all existing files in their exact current state.

2. **Temporary Files Only (If Needed)**:
   - Creating temporary or scratch files is allowed ONLY if strictly required for
     verification, analysis, or scratchpad computation needed by the prompt.
   - All temporary files must be placed in scratch / temporary locations (e.g. within
     `.agents/plans` or temporary paths) and should not pollute source directories.
   - Creating a brand-new file is permitted only when the user explicitly requests it
     (for example a new skill or a saved plan); never overwrite an existing file.

3. **Read-Only Analysis & Explanation**:
   - Use investigation tools (`read_file`, `grep`, `list_directory`, `find_path`) to
     analyze code.
   - Use `terminal` only for non-mutating commands (e.g. `git --no-pager log`,
     `git --no-pager status`).
   - Provide answers through clear markdown explanations, code snippets, diff
     illustrations, and tables in the chat response.

4. **No Mutating Commands**:
   - Do NOT run terminal commands that write, delete, install, format, or commit
     files (e.g. `vp install`, `vp check --fix`, `rm`, `git commit`).
