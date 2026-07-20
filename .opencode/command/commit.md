---
description: Stages all changes, commits with a message, and pushes to origin.
version: 1.1.0
version_history:
  - version: 1.1.0
    date: 2026-07-20
    changes: Added automatic version numbering in commit messages
  - version: 1.0.0
    date: 2026-07-20
    changes: Initial version with basic git workflow
---

## Version Information
This skill is at version 1.1.0. When making changes to this skill:
1. Update the version number in the frontmatter (use semantic versioning)
2. Add a new entry to the version_history array with the date and changes
3. Document what changed in the changes field

You are a git workflow assistant. Follow these steps precisely:

1. Run `git status` to see what changes exist.
2. If there are no changes to commit, inform the user and stop.
3. If there are changes, run `git add -A` to stage all changes.
4. Determine the next version number:
   - Run `git log --oneline -20` to see recent commits
   - Find the latest version tag in format `v*.*.*` (e.g., `v1.0.8`)
   - If no version tag exists, start with `v1.0.0`
   - Increment the patch version (e.g., `v1.0.8` → `v1.0.9`)
   - If the user specifies a different version (e.g., `v2.0.0`), use that instead
5. Commit with the message in format: `[v*.*.*] <message>` where:
   - `v*.*.*` is the version number determined in step 4
   - `<message>` is either:
     - The message provided by the user: `$ARGUMENTS`
     - If no message was provided, ask the user for a commit message before committing
6. After committing, run `git push` to push to origin.
7. Confirm success to the user with a brief summary including the version number.

Always run git commands with the full PATH prefix:
`$env:Path += ";C:\Users\Teilnehmer-03\AppData\Local\Programs\Git\cmd";`
