import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ReportComponent } from './report.component';
import { DailyAttedanceDetailsComponent } from './daily-attedance-details/daily-attedance-details.component';
import { FormVComponent } from './form-v/form-v.component';
import { FormXComponent } from './form-x/form-x.component';
import { Form3aComponent } from './form3a/form3a.component';
import { Form6Component } from './form6/form6.component';
import { Form12Component } from './form12/form12.component';
import { SalaryRegisterComponent } from './salary-register/salary-register.component';
import { WagesSlipComponent } from './wages-slip/wages-slip.component';
import { EpfChallanComponent } from './epf-challan/epf-challan.component';
import { EsiChallanComponent } from './esi-challan/esi-challan.component';
import { EsiForm6Component } from './esi-form6/esi-form6.component';
import { EsiForm7Component } from './esi-form7/esi-form7.component';
import { FormAComponent } from './form-a/form-a.component';
import { FormBComponent } from './form-b/form-b.component';
import { FormIComponent } from './form-i/form-i.component';
import { FormIvCComponent } from './form-iv-c/form-iv-c.component';
import { FormIveeComponent } from './form-ivee/form-ivee.component';
import { FormIvfComponent } from './form-ivf/form-ivf.component';
import { FormXvComponent } from './form-xv/form-xv.component';
import { FormvComponent } from './formv/formv.component';
import { AccidentReportComponent } from './accident-report/accident-report.component';
import { FormDComponent } from './form-d/form-d.component';
import { EmployeePunchComponent } from './employee-punch/employee-punch.component';
import { EmployeeMonthlyReportComponent } from './employee-monthly-report/employee-monthly-report.component';
import { DatewiseAttendanceComponent } from './datewise-attendance/datewise-attendance.component';
import { MonthlySalaryDetailsComponent } from './monthly-salary-details/monthly-salary-details.component';
import { DepartmentwiseSalComponent } from './departmentwise-sal/departmentwise-sal.component';
import { CategorywiseSalComponent } from './categorywise-sal/categorywise-sal.component';
import { DatewisePunchlistComponent } from './datewise-punchlist/datewise-punchlist.component';
import { OTLatePunchReportComponent } from './OT-Late_Punch-Report/ot-late-punch-report/ot-late-punch-report.component';
import { OTReportComponent } from './OT_REPORT/ot-report/ot-report.component';
import { DatewiseEmployeePunchComponent } from './Datewise-Employee-punch/datewise-employee-punch/datewise-employee-punch.component';
import { DateWiseLeaveComponent } from './Date-wise-leave-report/date-wise-leave/date-wise-leave.component';
import { LeaveSummaryReportComponent } from './leave-summary-report/leave-summary-report.component';
import { EmployeeYearlyReportComponent } from './employee-yearly-report/employee-yearly-report.component';
const routes: Routes = [
  { path: '', component: ReportComponent },
  { path: 'datewise-punchlist', component: DatewisePunchlistComponent },
  { path: 'daily-attedance-details', component: DailyAttedanceDetailsComponent },
  { path: 'employee-punch', component: EmployeePunchComponent },
  { path: 'employee-monthly-report', component: EmployeeMonthlyReportComponent },
  { path: 'datewise-attendance', component: DatewiseAttendanceComponent },
  { path: 'monthly-salary-details', component: MonthlySalaryDetailsComponent },
  { path: 'departmentwise-sal', component: DepartmentwiseSalComponent },
  { path: 'categorywise-sal', component: CategorywiseSalComponent },
{ path: 'form-v', component: FormVComponent },
{ path: 'form-x', component: FormXComponent },
{ path: 'form3a', component: Form3aComponent },
{ path: 'form6', component: Form6Component },
{ path: 'form12', component: Form12Component },
{ path: 'salary-register', component: SalaryRegisterComponent },
{ path: 'wages-slip', component: WagesSlipComponent },
{ path: 'epf-challan', component: EpfChallanComponent },
{ path: 'esi-challan', component: EsiChallanComponent },
{ path: 'esi-form6', component: EsiForm6Component },
{ path: 'esi-form7', component: EsiForm7Component },
{ path: 'form-a', component: FormAComponent },
{ path: 'form-b', component: FormBComponent },
{ path: 'form-i', component: FormIComponent },
{ path: 'form-iv-c', component: FormIvCComponent },
{ path: 'form-ivee', component: FormIveeComponent },
{ path: 'form-ivf', component: FormIvfComponent },
{ path: 'form-xv', component: FormXvComponent },
{ path: 'formv', component: FormvComponent },
{ path: 'accident-report', component: AccidentReportComponent },
{ path: 'form-d', component: FormDComponent },
{ path: 'ot-late-punch-report', component: OTReportComponent },
{ path: 'datewise-employee-punch', component: DatewiseEmployeePunchComponent },
{ path: 'datewise-leave', component: DateWiseLeaveComponent },
{ path: 'leave-summary-report', component: LeaveSummaryReportComponent },
{ path: 'employee-yearly-report', component: EmployeeYearlyReportComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportRoutingModule { }
