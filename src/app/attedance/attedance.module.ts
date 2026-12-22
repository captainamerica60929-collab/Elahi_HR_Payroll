import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AttedanceRoutingModule } from './attedance-routing.module';
import { SharedModule } from '../shared/shared.module';
import { ManualAttedanceComponent } from './manual-attedance/manual-attedance.component';
import { MissPunchComponent } from './miss-punch/miss-punch.component';
import { MonthlyAttendenceComponent } from './monthly-attendence/monthly-attendence.component';
import { EmployeePunchComponent } from './employee-punch/employee-punch.component';
import { CalendarModule } from 'primeng/calendar';
import { InputSwitchModule } from 'primeng/inputswitch';
import { WeekOffComponent } from './week-off/week-off.component';
import { EmpLeaveEntryComponent } from './Employee-LeaveEntry/emp-leave-entry/emp-leave-entry.component';
import { ExcelUploadLeaveentryComponent } from './Excel-Upload-for-LeaveEntry/excel-upload-leaveentry/excel-upload-leaveentry.component';


@NgModule({
  declarations: [
    ManualAttedanceComponent,
    MissPunchComponent,
    MonthlyAttendenceComponent,
    EmployeePunchComponent,
    WeekOffComponent,
    EmpLeaveEntryComponent,
    ExcelUploadLeaveentryComponent,
  ],
  imports: [
    CommonModule,
    InputSwitchModule,
    AttedanceRoutingModule,
    CalendarModule,
    SharedModule
  ]
})
export class AttedanceModule { }
