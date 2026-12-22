import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { DefaultComponent } from './default/default.component';
import { AttedanceComponent } from './attedance/attedance.component';
import { SalaryComponent } from './salary/salary.component';
import { EmployeeAttendanceComponent } from './employee-attendance/employee-attendance.component';
import { EmployeeProfileComponent } from './employee-profile/employee-profile.component';
// import { KnobModule } from 'primeng/knob';


@NgModule({
  declarations: [ DefaultComponent, AttedanceComponent, SalaryComponent, EmployeeAttendanceComponent, EmployeeProfileComponent,],
  imports: [
    CommonModule,
    DashboardRoutingModule,
    FormsModule,
    SharedModule
  ]
})
export class DashboardModule { }
