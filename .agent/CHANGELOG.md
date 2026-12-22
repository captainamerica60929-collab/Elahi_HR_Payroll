# Change Log (append-only)

## CHG-20261222-001  |  2026-12-22 10:56 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-22 10:56 IST
- Goal: Reset `.agent/CHANGELOG.md`, `.agent/PROJECT_FLOW.md`, and `.agent/backups/` to start a separate change-control history for the Elahi HR Payroll frontend workspace while preserving `GEMINI.md` and `.agent/RULES.md`.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | MOVE | `d:\Projects\angular project\Elahi HR Payroll\frontend\.agent\backups\CHG-20261217-* .. CHG-20261221-*` | `d:\Projects\angular project\Elahi HR Payroll\frontend\.agent\backups\CHG-20261222-001\old_backups\` | `d:\Projects\angular project\Elahi HR Payroll\frontend\.agent\backups\CHG-20261222-001\old_backups\` |
| 2 | EDIT | `d:\Projects\angular project\Elahi HR Payroll\frontend\.agent\CHANGELOG.md` | (same) | `.agent/backups/CHG-20261222-001/CHANGELOG.md` |
| 3 | EDIT | `d:\Projects\angular project\Elahi HR Payroll\frontend\.agent\PROJECT_FLOW.md` | (same) | `.agent/backups/CHG-20261222-001/PROJECT_FLOW.md` |

### Commands run
- `New-Item -ItemType Directory -Force -Path ".agent\backups\CHG-20261222-001\old_backups"`
- `Copy-Item ".agent\CHANGELOG.md", ".agent\PROJECT_FLOW.md" -Destination ".agent\backups\CHG-20261222-001\"`
- `Move-Item ".agent\backups\CHG-20261217-*", ".agent\backups\CHG-20261219-*", ".agent\backups\CHG-20261221-*" -Destination ".agent\backups\CHG-20261222-001\old_backups\"`

### Summary of change
Archived the prior project's `.agent/CHANGELOG.md`, `.agent/PROJECT_FLOW.md`, and `.agent/backups/CHG-202612*` folders into `.agent/backups/CHG-20261222-001/`, and initialized a fresh `CHANGELOG.md` and `PROJECT_FLOW.md` scoped to `d:\Projects\angular project\Elahi HR Payroll\frontend`.

### Revert steps
1. Restore `.agent/backups/CHG-20261222-001/CHANGELOG.md` to `.agent/CHANGELOG.md`.
2. Restore `.agent/backups/CHG-20261222-001/PROJECT_FLOW.md` to `.agent/PROJECT_FLOW.md`.
3. Move `.agent/backups/CHG-20261222-001/old_backups/CHG-*` back to `.agent/backups/`.

### Project flow updated
Yes (initialized `.agent/PROJECT_FLOW.md` for `d:\Projects\angular project\Elahi HR Payroll\frontend`).

## CHG-20261222-002  |  2026-12-22 10:59 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-22 10:59 IST
- Goal: Update all backend API references in `.agent/PROJECT_FLOW.md` to use the explicit path `D:\Projects\angular project\Elahi HR Payroll\API`.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | `d:\Projects\angular project\Elahi HR Payroll\frontend\.agent\PROJECT_FLOW.md` | (same) | `.agent/backups/CHG-20261222-002/PROJECT_FLOW.md` |
| 2 | EDIT | `d:\Projects\angular project\Elahi HR Payroll\frontend\.agent\CHANGELOG.md` | (same) | `.agent/backups/CHG-20261222-002/CHANGELOG.md` |

### Commands run
- `New-Item -ItemType Directory -Force -Path ".agent\backups\CHG-20261222-002"`
- `Copy-Item ".agent\PROJECT_FLOW.md", ".agent\CHANGELOG.md" -Destination ".agent\backups\CHG-20261222-002\"`

### Summary of change
Replaced all relative `../API/` references in `.agent/PROJECT_FLOW.md` with `D:\Projects\angular project\Elahi HR Payroll\API\` (Sections 1, 2, 3, and 4) and added `CHG-20261222-002` to Section 5.

### Revert steps
1. Restore `.agent/backups/CHG-20261222-002/PROJECT_FLOW.md` to `.agent/PROJECT_FLOW.md`.
2. Restore `.agent/backups/CHG-20261222-002/CHANGELOG.md` to `.agent/CHANGELOG.md`.

### Project flow updated
Yes (Sections 1, 2, 3, 4, and 5 updated with `D:\Projects\angular project\Elahi HR Payroll\API\`).
