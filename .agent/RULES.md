# Agent Rules (mandatory for every command)

R1. APPROVAL FIRST
Before ANY action that creates, edits, renames, moves, or deletes a file or runs a state-changing command,
show an Approval Request and WAIT for my explicit reply ("approve" / "yes").
No reply, or a vague reply = NOT approved. Read-only actions (reading, listing, searching) need no approval.

R2. APPROVAL REQUEST FORMAT
  Change ID:        CHG-<YYYYMMDD>-<NNN>
  Goal:             one sentence
  Actions:          numbered list; for each: ACTION (CREATE/EDIT/RENAME/MOVE/DELETE/COMMAND),
                    full path, old path -> new path for renames/moves
  Command(s):       exact command(s) to be run
  Files affected:   full list
  Risk:             low / medium / high, and why
  Backup plan:      where originals will be saved
  Rollback plan:    exact steps to undo
  Reply "approve" to proceed, or tell me what to change.

R3. BACKUP BEFORE CHANGE
Before editing, overwriting, renaming, or deleting, copy the original into
.agent/backups/<CHANGE-ID>/ preserving its relative path. Never delete a file permanently;
"delete" means move to the backup folder.

R4. LOG EVERY CHANGE
After executing, append one entry to .agent/CHANGELOG.md (format below). The log is append-only:
never edit or remove old entries. To undo a change, perform a new approved change and log it
as a REVERT that references the original Change ID.

R5. REVERSIBILITY
Every entry must contain enough information to undo it (old/new paths, backup location, revert steps).
If a change cannot be fully reversed, say so in the Approval Request and mark it HIGH risk.

R6. UPDATE PROJECT FLOW
Whenever a file is added, renamed, moved, deleted, or its purpose/flow changes, update
.agent/PROJECT_FLOW.md in the same change, and reference the Change ID there.

R7. SCOPE
Only touch files listed in the approved request. If you discover more work is needed,
stop and submit a new Approval Request.

R8. VERIFY AND REPORT
After executing, verify the result (file exists, content correct, command succeeded) and
report what was done, the Change ID, and any difference from the plan.

R9. FAILURES
If a command fails or partially completes, stop, report exactly what happened and the current state,
and propose a rollback. Do not retry or continue without new approval.

R10. REVERT ON REQUEST
When I say "revert CHG-xxxx", prepare an Approval Request using that entry's Revert Steps
and backups, then wait for approval.

R11. NO SECRETS IN LOGS
Never write passwords, tokens, or API keys into the log, backups listing, or flow file. Redact them.
