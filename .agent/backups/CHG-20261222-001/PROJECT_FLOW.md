# Project Flow
Last updated: 2026-12-21 12:25 IST by CHG-20261221-003

## 1. Project purpose
GenuineHR is an HR Management, Attendance, and Payroll application using an Angular frontend (`frontend/`), an ASP.NET Web API / C# backend (`../API/`), SQL Server (`CHE_CA_PHOROTECH_HR` / `CHE_CA_PHOROTECH_HR_TEST`), and biometric device log/queue workers (`../Logs-Windows/`).

## 2. Folder / file map
| Path | Purpose | Depends on | Used by | Last changed (CHG-ID) |
|------|---------|------------|---------|-----------------------|
| `GEMINI.md` | Session bootstrap instructing agent to obey `.agent/RULES.md` | `.agent/RULES.md` | Agent sessions | CHG-20261217-001 |
| `.agent/RULES.md` | Mandatory approval, backup, logging, and scope rules | — | Agent sessions | CHG-20261217-001 |
| `.agent/CHANGELOG.md` | Append-only change history with revert steps | — | Auditing & rollback | CHG-20261217-001 |
| `.agent/PROJECT_FLOW.md` | Living architecture and file map | — | Developers & agent | CHG-20261217-001 |
| `.agent/backups/` | Pre-change file backups grouped by Change ID | — | Rollback / R10 | CHG-20261217-001 |
| `src/app/app.service.ts` | Shared HTTP client, date helpers, company/branch/ref state, loader flag, status color map | Angular `HttpClient` | All Angular feature modules | CHG-20261219-001 |
| `src/app/app-routing.module.ts` | Root lazy-loaded Angular routes | Feature modules | Angular Router | — |
| `src/app/dashboard/` | Attendance & HR summary dashboards and View Details modals/exports | `app.service.ts`, `../API/Controllers/HomeController.cs` | Dashboard users | — |
| `src/app/attedance/` | Manual attendance, monthly attendance, leave entry, Excel leave upload | `app.service.ts`, `../API/Controllers/AttendanceController.cs` | Attendance module | CHG-20261221-002 |
| `src/app/payroll/` | Additional salary, salary deduction, advance entry, payslip generation | `app.service.ts`, `../API/Controllers/PayrollController.cs` | Payroll module | CHG-20261217-002 |
| `src/app/report/` | Employee punch, daily/monthly/datewise attendance, leave summary, employee yearly, OT late punch | `app.service.ts`, `../API/Controllers/ReportsController.cs`, `ReportController.cs`, `PDFController.cs` | Reports module | CHG-20261219-005 |
| `src/app/master/` | Employee, shift, branch, department, holiday, and reference masters | `app.service.ts`, `../API/Controllers/MasterController.cs` | Master setup | — |
| `src/app/settings/` | Roles, permissions, users, company details, email schedules | `app.service.ts`, `../API/Controllers/SettingController.cs` | Admin/Settings | — |
| `src/app/transaction/` | Transaction screens | `../API/Controllers/transactionController.cs` | Transaction module | — |
| `../API/Genuine_API.csproj` | ASP.NET Web API backend project & controllers | SQL Server (`GIT0004\GIT`) | Angular frontend | CHG-20261217-003 |
| `../Logs-Windows/` | Device log sync & attendance queue worker (`Attandance_Update`) | `Device_Logs`, `Attendance_Process_Queue` | Automated attendance | — |

## 3. Main flow (how the pieces work together)
1. **Biometric Punches -> Attendance**: Device punches land in `Device_Logs` -> trigger inserts into `Attendance_Process_Queue` -> `Logs-Windows` worker runs `Attandance_Update` -> writes `Attendance_Master` (regular & contract labour shifts, work/OT minutes).
2. **Angular UI -> ASP.NET Web API -> SQL Server**: Angular components call `appservice.get(...)` / `post(...)` -> `../API/Controllers/*.cs` execute SQL / stored procedures against SQL Server -> return JSON (`DataTable` serialized via `GetJSONString`).
3. **Payroll**: `Monthly_Addon` (Additional Salary / Salary Deduction), `Advance_Entry_Details`, and `Attendance_Master` feed `PayrollController.Generate_Pay_Slip`, which writes `Monthly_Salary_Details`.

## 4. Entry points and key commands
- **Frontend build**: `npx ng build --prod=false` (run from `frontend/`)
- **Backend build**: `MSBuild.exe ..\API\Genuine_API.csproj /p:Configuration=Debug /nologo /v:minimal`

## 5. Change history pointers
- `CHG-20261221-003` (2026-12-21): Included `COFF`/`COF` leave in `Present_Days` in `PayrollController.Generate_Pay_Slip`.
- `CHG-20261221-002` (2026-12-21): Widened day columns (`68px`) in `/attedance/monthly-attendance` so `WOFF`/`COFF`/`HF/P` do not clip.
- `CHG-20261221-001` (2026-12-21): Updated `/report/employee-monthly-report` so `Leave Days` (`HoliDays`) sums `CL` + `EL` (including `0.5` half-days) and `Present_Days` excludes full `CL`/`EL`.
- `CHG-20261219-009` (2026-12-19): Fixed `CAST` conversion error on empty/invalid punch times in `/report/datewise-punchlist` (`TRY_CAST`).
- `CHG-20261219-008` (2026-12-19): Added Dashboard `Late_Minutes` calculation, `Shift`/`Late Min` columns, and fixed query params in `/report/ot-late-punch-report`.
- `CHG-20261219-007` (2026-12-19): Fixed half-day (`am_leave_type = 0.50`) + `P` aggregation (`Present_Days`, `Absent_Days`, `OT_Minutes`, `lop_min`) in `PayrollController.Generate_Pay_Slip`.
- `CHG-20261219-006` (2026-12-19): Fixed half-day (`am_leave_type = 0.50`) + `P` aggregation and `HF/P` daily status in `usp_Report_Employee_Yearly` and `usp_Report_Employee_Yearly_Daily`.
- `CHG-20261219-005` (2026-12-19): Fixed half-day (`am_leave_type = 0.50`) `T`, `P`/`CL`/`EL` counts, and `HF/P` display in `/report/datewise-punchlist`.
- `CHG-20261219-004` (2026-12-19): Added `HF/P` half-day + present handling and yellow color coding to `/report/ot-late-punch-report`.
- `CHG-20261219-003` (2026-12-19): Fixed half-day (`am_leave_type = 0.50`) `Total_Days`, `Present_Days`, and `CL`/`EL`/`PL` counts in `/report/employee-monthly-report`.
- `CHG-20261219-002` (2026-12-19): Added `HF/P` half-day + present handling and color coding to `/report/daily-attedance-details` and `/attedance/manual-attedance`.
- `CHG-20261219-001` (2026-12-19): Fixed half-day (`am_leave_type = 0.50`) aggregation, `HF/P` display, and yellow color coding in `/attedance/monthly-attendance`.
- `CHG-20261217-003` (2026-12-17): Switched `Monthly_Addon` (`get_Additional_Salary_Details` & `Update_Addon`) to exact-date grouping (`yyyy-MM-dd`) for `payroll/salary-deduction` and `payroll/additional-salary`.
- `CHG-20261217-002` (2026-12-17): Applied reliable `(change)` + `(focusout)` saving and error-handling improvements to `payroll/additional-salary`.
- `CHG-20261217-001` (2026-12-17): Initialized change-control system (`GEMINI.md`, `.agent/RULES.md`, `.agent/CHANGELOG.md`, `.agent/PROJECT_FLOW.md`, `.agent/backups/`).

## 6. Open items / review notes
- Keep `PROJECT_FLOW.md` updated whenever new files, routes, controllers, or stored procedures are added or modified.
