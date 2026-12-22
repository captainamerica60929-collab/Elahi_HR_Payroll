# Project Flow
Last updated: 2026-12-22 10:59 IST by CHG-20261222-002

## 1. Project purpose
Elahi HR Payroll (GenuineHR) is an HR Management, Attendance, and Payroll application using an Angular frontend (`d:\Projects\angular project\Elahi HR Payroll\frontend\`), an ASP.NET Web API / C# backend (`D:\Projects\angular project\Elahi HR Payroll\API\`), SQL Server, and biometric device log/queue workers.

## 2. Folder / file map
| Path | Purpose | Depends on | Used by | Last changed (CHG-ID) |
|------|---------|------------|---------|-----------------------|
| `GEMINI.md` | Session bootstrap instructing agent to obey `.agent/RULES.md` | `.agent/RULES.md` | Agent sessions | CHG-20261222-001 |
| `.agent/RULES.md` | Mandatory approval, backup, logging, and scope rules | — | Agent sessions | CHG-20261222-001 |
| `.agent/CHANGELOG.md` | Append-only change history with revert steps | — | Auditing & rollback | CHG-20261222-001 |
| `.agent/PROJECT_FLOW.md` | Living architecture and file map | — | Developers & agent | CHG-20261222-001 |
| `.agent/backups/` | Pre-change file backups grouped by Change ID | — | Rollback / R10 | CHG-20261222-001 |
| `src/app/app.service.ts` | Shared HTTP client, date helpers, company/branch/ref state, loader flag, status color map | Angular `HttpClient` | All Angular feature modules | — |
| `src/app/app-routing.module.ts` | Root lazy-loaded Angular routes | Feature modules | Angular Router | — |
| `src/app/dashboard/` | Attendance & HR summary dashboards and View Details modals/exports | `app.service.ts`, `D:\Projects\angular project\Elahi HR Payroll\API\Controllers\HomeController.cs` | Dashboard users | — |
| `src/app/attedance/` | Manual attendance, monthly attendance, leave entry, Excel leave upload | `app.service.ts`, `D:\Projects\angular project\Elahi HR Payroll\API\Controllers\AttendanceController.cs` | Attendance module | — |
| `src/app/payroll/` | Additional salary, salary deduction, advance entry, payslip generation | `app.service.ts`, `D:\Projects\angular project\Elahi HR Payroll\API\Controllers\PayrollController.cs` | Payroll module | — |
| `src/app/report/` | Employee punch, daily/monthly/datewise attendance, leave summary, employee yearly, OT late punch | `app.service.ts`, `D:\Projects\angular project\Elahi HR Payroll\API\Controllers\ReportsController.cs`, `ReportController.cs`, `PDFController.cs` | Reports module | — |
| `src/app/master/` | Employee, shift, branch, department, holiday, and reference masters | `app.service.ts`, `D:\Projects\angular project\Elahi HR Payroll\API\Controllers\MasterController.cs` | Master setup | — |
| `src/app/settings/` | Roles, permissions, users, company details, email schedules | `app.service.ts`, `D:\Projects\angular project\Elahi HR Payroll\API\Controllers\SettingController.cs` | Admin/Settings | — |
| `src/app/transaction/` | Transaction screens | `D:\Projects\angular project\Elahi HR Payroll\API\Controllers\transactionController.cs` | Transaction module | — |
| `D:\Projects\angular project\Elahi HR Payroll\API\Genuine_API.csproj` | ASP.NET Web API backend project & controllers | SQL Server | Angular frontend | CHG-20261222-002 |

## 3. Main flow (how the pieces work together)
1. **Biometric Punches -> Attendance**: Device punches land in `Device_Logs` -> trigger inserts into `Attendance_Process_Queue` -> queue worker runs `Attandance_Update` -> writes `Attendance_Master` (regular & contract labour shifts, work/OT minutes).
2. **Angular UI -> ASP.NET Web API -> SQL Server**: Angular components call `appservice.get(...)` / `post(...)` -> `D:\Projects\angular project\Elahi HR Payroll\API\Controllers\*.cs` execute SQL / stored procedures against SQL Server -> return JSON (`DataTable` serialized via `GetJSONString`).
3. **Payroll**: `Monthly_Addon` (Additional Salary / Salary Deduction), `Advance_Entry_Details`, and `Attendance_Master` feed `PayrollController.Generate_Pay_Slip`, which writes `Monthly_Salary_Details`.

## 4. Entry points and key commands
- **Frontend build**: `npx ng build --prod=false` (run from `d:\Projects\angular project\Elahi HR Payroll\frontend\`)
- **Backend build**: `MSBuild.exe "D:\Projects\angular project\Elahi HR Payroll\API\Genuine_API.csproj" /p:Configuration=Debug /nologo /v:minimal`

## 5. Change history pointers
- `CHG-20261222-002` (2026-12-22): Updated backend API references in `.agent/PROJECT_FLOW.md` to `D:\Projects\angular project\Elahi HR Payroll\API\`.
- `CHG-20261222-001` (2026-12-22): Initialized separate change-control history (`.agent/CHANGELOG.md`, `.agent/PROJECT_FLOW.md`, `.agent/backups/`) for `d:\Projects\angular project\Elahi HR Payroll\frontend\`.

## 6. Open items / review notes
- Keep `PROJECT_FLOW.md` updated whenever new files, routes, controllers, or stored procedures are added or modified.
