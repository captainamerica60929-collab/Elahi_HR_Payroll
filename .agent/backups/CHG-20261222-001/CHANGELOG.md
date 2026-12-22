# Change Log (append-only)

## CHG-20261217-001  |  2026-12-17 11:57 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-17 11:57 IST
- Goal: Initialize the change-control system (`GEMINI.md`, `.agent/RULES.md`, `.agent/CHANGELOG.md`, `.agent/PROJECT_FLOW.md`, and `.agent/backups/`).
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | CREATE | (none) | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\GEMINI.md | .agent/backups/CHG-20261217-001/ |
| 2 | CREATE | (none) | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\.agent\RULES.md | .agent/backups/CHG-20261217-001/ |
| 3 | CREATE | (none) | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\.agent\CHANGELOG.md | .agent/backups/CHG-20261217-001/ |
| 4 | CREATE | (none) | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\.agent\PROJECT_FLOW.md | .agent/backups/CHG-20261217-001/ |

### Commands run
- `New-Item -ItemType Directory -Force -Path ".agent\backups\CHG-20261217-001"`

### Summary of change
Created `GEMINI.md`, `.agent/RULES.md`, `.agent/CHANGELOG.md`, `.agent/PROJECT_FLOW.md`, and `.agent/backups/CHG-20261217-001/` to enforce approval-first, reversible change tracking and living project documentation.

### Revert steps
1. Delete `d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\GEMINI.md`.
2. Delete `d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\.agent\`.

### Project flow updated
Yes (created initial `.agent/PROJECT_FLOW.md` by scanning workspace and `../API/Controllers`).

## CHG-20261217-002  |  2026-12-17 12:11 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-17 12:11 IST
- Goal: Apply the same reliable save and error-handling improvements from `payroll/salary-deduction` to `payroll/additional-salary`.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\src\app\payroll\additional-salary\additional-salary.component.ts | (same) | .agent/backups/CHG-20261217-002/src/app/payroll/additional-salary/additional-salary.component.ts |
| 2 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\src\app\payroll\additional-salary\additional-salary.component.html | (same) | .agent/backups/CHG-20261217-002/src/app/payroll/additional-salary/additional-salary.component.html |

### Commands run
- `Copy-Item "src\app\payroll\additional-salary\additional-salary.component.ts", "src\app\payroll\additional-salary\additional-salary.component.html" -Destination ".agent\backups\CHG-20261217-002\src\app\payroll\additional-salary"`
- `npx ng build --prod=false`

### Summary of change
Added `(change)="Update_Addon(...)"` alongside `(focusout)` on all 5 editable addition inputs (`A_Incentive`, `A_Att_Bonus`, `A_OT_Amount`, `A_Others`, `A_OP_Amount`), added an error callback to reset `appservice.isload = false` on HTTP error, and normalized `'Insert'` response checking in `Update_Addon()`.

### Revert steps
1. Restore `.agent/backups/CHG-20261217-002/src/app/payroll/additional-salary/additional-salary.component.ts` to `src/app/payroll/additional-salary/additional-salary.component.ts`.
2. Restore `.agent/backups/CHG-20261217-002/src/app/payroll/additional-salary/additional-salary.component.html` to `src/app/payroll/additional-salary/additional-salary.component.html`.

### Project flow updated
Yes (updated `src/app/payroll/` row and Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261217-003  |  2026-12-17 18:33 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-17 18:33 IST
- Goal: Switch `Monthly_Addon` loading (`get_Additional_Salary_Details`) and saving (`Update_Addon`) from calendar-month (`yyyyMM`) grouping to exact-date (`yyyy-MM-dd`) grouping for both `payroll/salary-deduction` and `payroll/additional-salary`.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\PayrollController.cs | (same) | .agent/backups/CHG-20261217-003/API/Controllers/PayrollController.cs |

### Commands run
- `Copy-Item "..\API\Controllers\PayrollController.cs" -Destination ".agent\backups\CHG-20261217-003\API\Controllers\"`
- `& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\amd64\MSBuild.exe" "..\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`
- `sqlcmd -S "GIT0004\GIT" -E -d "CHE_CA_PHOROTECH_HR" -Q "..."` (read-only date-isolation verification)

### Summary of change
Updated `get_Additional_Salary_Details` and `Update_Addon` in `PayrollController.cs` to match `Monthly_Addon.[Month]` on the exact picked date (`>= @GivenDate AND < DATEADD(DAY, 1, @GivenDate)`) instead of `CONVERT(VARCHAR(6), [Month], 112) = yyyyMM`. Entries on different dates in the same calendar month (such as `2026-11-20` vs `2026-11-24` across a `22nd-21st` payroll cut-off) now stay separate and align with `Generate_Pay_Slip`'s `[Month] >= From AND [Month] < To + 1` aggregation.

### Revert steps
1. Restore `.agent/backups/CHG-20261217-003/API/Controllers/PayrollController.cs` to `..\API\Controllers\PayrollController.cs`.
2. Rebuild `..\API\Genuine_API.csproj`.

### Project flow updated
Yes (updated `../API/Genuine_API.csproj` row and Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261219-001  |  2026-12-19 12:14 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-19 12:13 IST
- Goal: Fix half-day (`am_leave_type = 0.50`) total day inflation, fractional `P`/`CL`/`EL` counts, `HF/P` display, and yellow color coding in `/attedance/monthly-attendance`.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\PayrollController.cs | (same) | .agent/backups/CHG-20261219-001/API/Controllers/PayrollController.cs |
| 2 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\src\app\app.service.ts | (same) | .agent/backups/CHG-20261219-001/src/app/app.service.ts |

### Commands run
- `Copy-Item` originals into `.agent\backups\CHG-20261219-001\`
- `& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\amd64\MSBuild.exe" "..\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`
- `npx ng build --prod=false`
- `sqlcmd -S "GIT0004\GIT" -E -d "CHE_CA_PHOROTECH_HR" -Q "..."` (verified `PS16` Dec 2026 totals and `HF/P` output)

### Summary of change
Pre-aggregated `Attendance_Master` per `(am_emp_code, CAST(am_date AS DATE))` in `get_Monthly_Attendance_Details` (`DailyAM` CTE) so half-day dates with both a `P` punch row and a `0.50` leave row no longer duplicate the date in `T`, count `P` as `0.5` and `CL`/`EL` using `am_leave_type` (`0.5`), and display `HF/P`. Added `case 'HF/P': return "yellow_";` in `AppService.getcolor`.

### Revert steps
1. Restore `.agent/backups/CHG-20261219-001/API/Controllers/PayrollController.cs` to `..\API\Controllers\PayrollController.cs`.
2. Restore `.agent/backups/CHG-20261219-001/src/app/app.service.ts` to `src\app\app.service.ts`.
3. Rebuild backend and frontend.

### Project flow updated
Yes (updated `src/app/app.service.ts` and Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261219-002  |  2026-12-19 12:32 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-19 12:31 IST
- Goal: Show `HF/P` (and prevent duplicate rows) for half-day (`am_leave_type = 0.50`) + present (`P`) dates in `/report/daily-attedance-details` and `/attedance/manual-attedance`, while preserving all edit-modal fields.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\ReportsController.cs | (same) | .agent/backups/CHG-20261219-002/API/Controllers/ReportsController.cs |
| 2 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\PayrollController.cs | (same) | .agent/backups/CHG-20261219-002/API/Controllers/PayrollController.cs |
| 3 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\src\app\report\daily-attedance-details\daily-attedance-details.component.html | (same) | .agent/backups/CHG-20261219-002/src/app/report/daily-attedance-details/daily-attedance-details.component.html |

### Commands run
- `Copy-Item` originals into `.agent\backups\CHG-20261219-002\`
- `& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\amd64\MSBuild.exe" "..\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`
- `$env:NODE_OPTIONS="--max-old-space-size=4096"; npx ng build --prod=false`
- `sqlcmd -S "GIT0004\GIT" -E -d "CHE_CA_PHOROTECH_HR" -Q "..."` (verified `PS16` on `2026-12-10` and `2026-12-14`)

### Summary of change
Added `DailySummary` + `RankedAM` CTEs to `get_Daily_Attedance_Details` in both `ReportsController.cs` and `PayrollController.cs` so half-day (`am_leave_type = 0.5`) + `P` dates return a single row with `Status = 'HF/P'` and retain all `P` row punch/shift/edit fields. Added `[ngClass]="appservice.getcolor(rowData.Status)"` to `daily-attedance-details.component.html`.

### Revert steps
1. Restore the 3 files from `.agent/backups/CHG-20261219-002/`.
2. Rebuild backend and frontend.

### Project flow updated
Yes (updated `src/app/report/` and Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261219-003  |  2026-12-19 12:55 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-19 12:54 IST
- Goal: Fix `/report/employee-monthly-report` (`get_Employee_Monthly_Reports`) so half-day (`am_leave_type = 0.50`) + `P` dates do not inflate `Total_Days` or `Present_Days` and accurately count `0.5` in `CL`/`EL`/`PL`.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\ReportsController.cs | (same) | .agent/backups/CHG-20261219-003/API/Controllers/ReportsController.cs |

### Commands run
- `Copy-Item "..\API\Controllers\ReportsController.cs" -Destination ".agent\backups\CHG-20261219-003\API\Controllers\"`
- `& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\amd64\MSBuild.exe" "..\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`
- `sqlcmd -S "GIT0004\GIT" -E -d "CHE_CA_PHOROTECH_HR" -Q "..."` (verified `PS16` Dec 2026 counts)

### Summary of change
Aggregated `#AM` per `(emp_id, am_dt)` into `#DailyAM` in `ReportsController.get_Employee_Monthly_Reports` (filtering `ISNULL(am_active_status, 'A') = 'A'`), counting `Present_Days` as `0.5` when `HasP = 1 AND HasHalfLeave = 1` and summing `CL`/`EL`/`PL` using `am_leave_type`.

### Revert steps
1. Restore `.agent/backups/CHG-20261219-003/API/Controllers/ReportsController.cs` to `..\API\Controllers\ReportsController.cs`.
2. Rebuild `..\API\Genuine_API.csproj`.

### Project flow updated
Yes (updated `src/app/report/` and Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261219-004  |  2026-12-19 13:02 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-19 13:01 IST
- Goal: Show `HF/P` (with yellow color coding) and prevent duplicate rows for half-day (`am_leave_type = 0.50`) + `P` dates in `/report/ot-late-punch-report`.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\ReportsController.cs | (same) | .agent/backups/CHG-20261219-004/API/Controllers/ReportsController.cs |
| 2 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\src\app\report\OT-Late_Punch-Report\ot-late-punch-report\ot-late-punch-report.component.html | (same) | .agent/backups/CHG-20261219-004/src/app/report/OT-Late_Punch-Report/ot-late-punch-report/ot-late-punch-report.component.html |

### Commands run
- `Copy-Item` originals into `.agent\backups\CHG-20261219-004\`
- `& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\amd64\MSBuild.exe" "..\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`
- `$env:NODE_OPTIONS="--max-old-space-size=4096"; npx ng build --prod=false`
- `sqlcmd -S "GIT0004\GIT" -E -d "CHE_CA_PHOROTECH_HR" -Q "..."` (verified `PS16` `2026-12-10` to `2026-12-15`)

### Summary of change
Added `DailySummary` + `RankedAM` CTEs to `ReportsController.Get_OT_and_LatePunch_Details` so dates with both `P` and `am_leave_type = 0.5` return 1 row with `Status = 'HF/P'` and preserve the `P` row's punch, shift, work-min, and OT values. Added `[ngClass]="appservice.getcolor(rowData.Status)"` to `ot-late-punch-report.component.html`.

### Revert steps
1. Restore the 2 files from `.agent/backups/CHG-20261219-004/`.
2. Rebuild backend and frontend.

### Project flow updated
Yes (updated `src/app/report/` and Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261219-005  |  2026-12-19 13:25 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-19 13:24 IST
- Goal: Fix `/report/datewise-punchlist` (`ReportsController.get_Monthly_Attendance_punch`) so half-day (`am_leave_type = 0.50`) + `P` dates do not inflate `T`, count `0.5` in `P`/`CL`/`EL`, and display `HF/P` (highlighted yellow).
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\ReportsController.cs | (same) | .agent/backups/CHG-20261219-005/API/Controllers/ReportsController.cs |

### Commands run
- `Copy-Item "..\API\Controllers\ReportsController.cs" -Destination ".agent\backups\CHG-20261219-005\API\Controllers\"`
- `& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\amd64\MSBuild.exe" "..\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`
- `sqlcmd -S "GIT0004\GIT" -E -d "CHE_CA_PHOROTECH_HR" -Q "..."` (verified `PS16` Dec 2026)

### Summary of change
Pre-filtered `Attendance_Master` by date range and `ISNULL(am_active_status, 'A') = 'A'` into `FilteredAM`, aggregated per `(emp_id, am_dt)` into `DailyAM`, set `DailyStatus = 'HF/P'` and `IsP = 0.5` when `HasP = 1 AND HasHalfLeave = 1`, and summed `CL`/`EL` using `am_leave_type`.

### Revert steps
1. Restore `.agent/backups/CHG-20261219-005/API/Controllers/ReportsController.cs` to `..\API\Controllers\ReportsController.cs`.
2. Rebuild `..\API\Genuine_API.csproj`.

### Project flow updated
Yes (updated `src/app/report/` and Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261219-006  |  2026-12-19 14:15 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-19 14:13 IST
- Goal: Fix `dbo.usp_Report_Employee_Yearly` and `dbo.usp_Report_Employee_Yearly_Daily` so half-day (`am_leave_type = 0.50`) + `P` dates preserve `0.50` Present, `0.50` Leave, worked minutes/punches, and show `HF/P` in the daily drill-down.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | ALTER | CHE_CA_PHOROTECH_HR.dbo.usp_Report_Employee_Yearly | (same) | .agent/backups/CHG-20261219-006/usp_Report_Employee_Yearly.sql |
| 2 | ALTER | CHE_CA_PHOROTECH_HR.dbo.usp_Report_Employee_Yearly_Daily | (same) | .agent/backups/CHG-20261219-006/usp_Report_Employee_Yearly_Daily.sql |

### Commands run
- Exported original `OBJECT_DEFINITION` of both procedures to `.agent/backups/CHG-20261219-006/`
- Executed `ALTER PROCEDURE dbo.usp_Report_Employee_Yearly` and `ALTER PROCEDURE dbo.usp_Report_Employee_Yearly_Daily` on `CHE_CA_PHOROTECH_HR`
- Executed `EXEC dbo.usp_Report_Employee_Yearly @EmpId=166, @Year=2026` and `EXEC dbo.usp_Report_Employee_Yearly_Daily @EmpId=166, @Year=2026, @Month=12`

### Summary of change
Replaced `ROW_NUMBER() ... ORDER BY am_id DESC` single-row truncation in both stored procedures with per-date aggregation (`HasP` + `HasHalfLeave`, summing `WorkMin`/`LateMin`/`EarlyMin`/`OtHours`, preferring `P` punch row for `In_Time`/`Out_Time`/`Shift_Name`, counting `0.50` `Present` + `0.50` `Leave`, and displaying `HF/P` in `usp_Report_Employee_Yearly_Daily`).

### Revert steps
1. Run `.agent/backups/CHG-20261219-006/usp_Report_Employee_Yearly.sql` (with `ALTER PROCEDURE`) on `CHE_CA_PHOROTECH_HR`.
2. Run `.agent/backups/CHG-20261219-006/usp_Report_Employee_Yearly_Daily.sql` (with `ALTER PROCEDURE`) on `CHE_CA_PHOROTECH_HR`.

### Project flow updated
Yes (updated Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261219-007  |  2026-12-19 14:35 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-19 14:32 IST
- Goal: Fix `PayrollController.Generate_Pay_Slip` so half-day (`am_leave_type = 0.50`) + `P` dates preserve `am_ot_min`, `lop_min`, and fractional `0.50` `Present_Days` / `Absent_Days` instead of dropping the `P` row.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\PayrollController.cs | (same) | .agent/backups/CHG-20261219-007/API/Controllers/PayrollController.cs |

### Commands run
- `Copy-Item "..\API\Controllers\PayrollController.cs" -Destination ".agent\backups\CHG-20261219-007\API\Controllers\"`
- `& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\amd64\MSBuild.exe" "..\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`
- `sqlcmd -S "GIT0004\GIT" -E -d "CHE_CA_PHOROTECH_HR" -Q "..."` (verified `PS16` Dec 2026 payslip attendance aggregation)

### Summary of change
Replaced `ROW_NUMBER() ... ORDER BY am_id DESC` single-row truncation in `Generate_Pay_Slip` with per-date aggregation (`HasP`, `HasHalfLeave`, `HasHalfPaidLeave`, summing `am_ot_min`, `am_latemincome`, `am_earliargo` from `P` rows) and updated `Present_Day` / `Absent_Day` `CASE` expressions to handle `0.50` half-days for both `Isweekend = 'Yes'` and `Isweekend = 'No'`.

### Revert steps
1. Restore `.agent/backups/CHG-20261219-007/API/Controllers/PayrollController.cs` to `..\API\Controllers\PayrollController.cs`.
2. Rebuild `..\API\Genuine_API.csproj`.

### Project flow updated
Yes (updated Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261219-008  |  2026-12-19 16:05 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-19 16:03 IST
- Goal: Add Dashboard `Late_Minutes` calculation (`Shift_Master` shift start + grace vs actual IN punch) to `/report/ot-late-punch-report` (`ReportsController.Get_OT_and_LatePunch_Details` and Angular UI/export) and fix `Fromdate`/`Todate`/`EMP` parameters.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\ReportsController.cs | (same) | .agent/backups/CHG-20261219-008/API/Controllers/ReportsController.cs |
| 2 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\src\app\report\OT-Late_Punch-Report\ot-late-punch-report\ot-late-punch-report.component.ts | (same) | .agent/backups/CHG-20261219-008/src/app/report/OT-Late_Punch-Report/ot-late-punch-report/ot-late-punch-report.component.ts |
| 3 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\src\app\report\OT-Late_Punch-Report\ot-late-punch-report\ot-late-punch-report.component.html | (same) | .agent/backups/CHG-20261219-008/src/app/report/OT-Late_Punch-Report/ot-late-punch-report/ot-late-punch-report.component.html |

### Commands run
- `Copy-Item` originals into `.agent\backups\CHG-20261219-008\`
- `& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\amd64\MSBuild.exe" "..\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`
- `$env:NODE_OPTIONS="--max-old-space-size=4096"; npx ng build --prod=false`
- `sqlcmd -S "GIT0004\GIT" -E -d "CHE_CA_PHOROTECH_HR" -Q "..."` (verified `Late_Minutes` matches Dashboard on `2026-12-18`)

### Summary of change
Added `LateCalc` `CROSS APPLY` in `Get_OT_and_LatePunch_Details` matching `PayrollController.GetDashboardBaseCte` (`Late_Minutes`, `Late_Time`, `Shift_In_Time`), fixed `Fromdate`/`Todate`/`EMP` query parameters and removed duplicate constructor call in `ot-late-punch-report.component.ts`, and added `Shift` and `Late Min` columns in `ot-late-punch-report.component.html` + exports.

### Revert steps
1. Restore the 3 files from `.agent/backups/CHG-20261219-008/`.
2. Rebuild backend and frontend.

### Project flow updated
Yes (updated Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261219-009  |  2026-12-19 16:33 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-19 16:31 IST
- Goal: Fix `Conversion failed when converting date and/or time from character string` in `/report/datewise-punchlist` (`ReportsController.get_Monthly_Attendance_punch`) using `TRY_CAST`.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\ReportsController.cs | (same) | .agent/backups/CHG-20261219-009/API/Controllers/ReportsController.cs |

### Commands run
- `Copy-Item "..\API\Controllers\ReportsController.cs" -Destination ".agent\backups\CHG-20261219-009\API\Controllers\"`
- `& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\amd64\MSBuild.exe" "..\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`
- `sqlcmd -S "GIT0004\GIT" -E -I -d "CHE_CA_PHOROTECH_HR" -Q "..."` (verified all 632 active employees across `2026-11-19` to `2026-12-19`)

### Summary of change
Replaced `CAST(am.am_intime AS datetime)` and `CAST(am.am_outtime AS datetime)` with `TRY_CAST(... AS datetime)` in `get_Monthly_Attendance_punch` (`weekend_query`) and guarded `am_outtime` `NULL`s so invalid/empty punch strings fall back cleanly to `ISNULL(am.AnyStatus, 'A')`.

### Revert steps
1. Restore `.agent/backups/CHG-20261219-009/API/Controllers/ReportsController.cs` to `..\API\Controllers\ReportsController.cs`.
2. Rebuild `..\API\Genuine_API.csproj`.

### Project flow updated
Yes (updated Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261221-001  |  2026-12-21 10:33 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-21 10:32 IST
- Goal: Update `ReportsController.get_Employee_Monthly_Reports` so `HoliDays` (`Leave Days` column) counts `CL` + `EL` (including `0.5` half-days) and `Present_Days` excludes full `CL`/`EL` while adding `0.5` on half-day worked dates.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\ReportsController.cs | (same) | .agent/backups/CHG-20261221-001/API/Controllers/ReportsController.cs |

### Commands run
- `Copy-Item "..\API\Controllers\ReportsController.cs" -Destination ".agent\backups\CHG-20261221-001\API\Controllers\"`
- `& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\amd64\MSBuild.exe" "..\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`
- `sqlcmd -S "GIT0004\GIT" -E -d "CHE_CA_PHOROTECH_HR" -Q "..."` (verified `PS16` Dec 2026)

### Summary of change
Updated `Present_Days` to exclude `'CL'` and `'EL'` (keeping `0.5` when `HasP = 1 AND HasHalfLeave = 1`) and updated `HoliDays` (`Leave Days` in UI) to `CAST(SUM(ISNULL(am.CL_Val, 0.0) + ISNULL(am.EL_Val, 0.0)) AS DECIMAL(18,1))`.

### Revert steps
1. Restore `.agent/backups/CHG-20261221-001/API/Controllers/ReportsController.cs` to `..\API\Controllers\ReportsController.cs`.
2. Rebuild `..\API\Genuine_API.csproj`.

### Project flow updated
Yes (updated Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261221-002  |  2026-12-21 11:51 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-21 11:50 IST
- Goal: Increase the day-column width in `/attedance/monthly-attendance` so `WOFF`, `COFF`, and `HF/P` display without clipping.
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\frontend\src\app\attedance\monthly-attendence\monthly-attendence.component.html | (same) | .agent/backups/CHG-20261221-002/src/app/attedance/monthly-attendence/monthly-attendence.component.html |

### Commands run
- `Copy-Item "src\app\attedance\monthly-attendence\monthly-attendence.component.html" -Destination ".agent\backups\CHG-20261221-002\src\app\attedance\monthly-attendence\"`
- `$env:NODE_OPTIONS="--max-old-space-size=4096"; npx ng build --prod=false`

### Summary of change
Updated `attendanceColumns` `<th>` and `<td>` in `monthly-attendence.component.html` to `min-width: 68px; width: 68px;` with `padding: 2px 4px;` and `text-align: center;` on the status `<input>`.

### Revert steps
1. Restore `.agent/backups/CHG-20261221-002/src/app/attedance/monthly-attendence/monthly-attendence.component.html` to `src\app\attedance\monthly-attendence\monthly-attendence.component.html`.
2. Rebuild frontend.

### Project flow updated
Yes (updated `src/app/attedance/` and Change history pointers in `.agent/PROJECT_FLOW.md`).

## CHG-20261221-003  |  2026-12-21 12:25 IST  |  Status: APPLIED
- Requested by: user
- Approved at: 2026-12-21 12:24 IST
- Goal: Include `COFF` (and `COF`) leave in `Present_Days` in `/payroll/pay-slip-generation` (`PayrollController.Generate_Pay_Slip`).
- Reverts: none

### Changes
| # | Action | Old path | New path | Backup location |
|---|--------|----------|----------|-----------------|
| 1 | EDIT | d:\Projects\angular project\HR Phorotech\GenuineHR-main\API\Controllers\PayrollController.cs | (same) | .agent/backups/CHG-20261221-003/API/Controllers/PayrollController.cs |

### Commands run
- `Copy-Item "..\API\Controllers\PayrollController.cs" -Destination ".agent\backups\CHG-20261221-003\API\Controllers\"`
- `& "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\amd64\MSBuild.exe" "..\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`
- `sqlcmd -S "GIT0004\GIT" -E -d "CHE_CA_PHOROTECH_HR" -Q "..."` (verified `COFF`/`COF` rows count in `Present_Days`)

### Summary of change
Added `'COFF'` and `'COF'` to `Present_Day`, `HasHalfPaidLeave`, and `COALESCE(MAX(CASE WHEN am_status IN (...)))` in `PayrollController.Generate_Pay_Slip`.

### Revert steps
1. Restore `.agent/backups/CHG-20261221-003/API/Controllers/PayrollController.cs` to `..\API\Controllers\PayrollController.cs`.
2. Rebuild `..\API\Genuine_API.csproj`.

### Project flow updated
Yes (updated Change history pointers in `.agent/PROJECT_FLOW.md`).
