import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DefaultComponent } from './default/default.component';
import { AttedanceComponent } from './attedance/attedance.component';
import { SalaryComponent } from './salary/salary.component';
import { EmployeeAttendanceComponent } from './employee-attendance/employee-attendance.component';
import { EmployeeProfileComponent } from './employee-profile/employee-profile.component';

const routes: Routes = [
  
{ path: 'default', component: DefaultComponent },
{ path: 'attedance', component: AttedanceComponent },
{ path: 'salary', component: SalaryComponent },
{ path: 'employee-attendance', component: EmployeeAttendanceComponent },
{ path: 'employee-profile', component: EmployeeProfileComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule { }
