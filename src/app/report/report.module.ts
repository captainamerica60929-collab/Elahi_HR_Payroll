import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportRoutingModule } from './report-routing.module';
import { ReportComponent } from './report.component';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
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
import { CalendarModule } from 'primeng/calendar';
import { DatewiseEmployeePunchComponent } from './Datewise-Employee-punch/datewise-employee-punch/datewise-employee-punch.component';
import { DateWiseLeaveComponent } from './Date-wise-leave-report/date-wise-leave/date-wise-leave.component';
import { LeaveSummaryReportComponent } from './leave-summary-report/leave-summary-report.component';
import { EmployeeYearlyReportComponent } from './employee-yearly-report/employee-yearly-report.component';
@NgModule({
  declarations: [ReportComponent, DailyAttedanceDetailsComponent, FormVComponent, FormXComponent, Form3aComponent, Form6Component, Form12Component, SalaryRegisterComponent, WagesSlipComponent, EpfChallanComponent, EsiChallanComponent, EsiForm6Component, EsiForm7Component, FormAComponent, FormBComponent, FormIComponent, FormIvCComponent, FormIveeComponent, FormIvfComponent, FormXvComponent, FormvComponent, AccidentReportComponent, FormDComponent, EmployeePunchComponent, EmployeeMonthlyReportComponent, DatewiseAttendanceComponent, MonthlySalaryDetailsComponent, DepartmentwiseSalComponent, CategorywiseSalComponent, DatewisePunchlistComponent, OTLatePunchReportComponent, OTReportComponent, DatewiseEmployeePunchComponent, DateWiseLeaveComponent, LeaveSummaryReportComponent, EmployeeYearlyReportComponent,
  ],
  imports: [
    CommonModule,
    ReportRoutingModule,
    FormsModule,
CalendarModule,
    SharedModule,

  ]
})
export class ReportModule { }
