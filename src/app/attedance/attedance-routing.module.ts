import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ManualAttedanceComponent } from './manual-attedance/manual-attedance.component';
import { MissPunchComponent } from './miss-punch/miss-punch.component';
import { MonthlyAttendenceComponent } from './monthly-attendence/monthly-attendence.component';
import { EmployeePunchComponent } from './employee-punch/employee-punch.component';
import { WeekOffComponent } from './week-off/week-off.component';
import { EmpLeaveEntryComponent } from './Employee-LeaveEntry/emp-leave-entry/emp-leave-entry.component';
const routes: Routes = [
  { path: 'manual-attedance', component: ManualAttedanceComponent },
  { path: 'miss-punch', component: MissPunchComponent },
  { path: 'monthly-attendance', component: MonthlyAttendenceComponent },
  { path: 'employee-punch', component: EmployeePunchComponent },
  { path: 'week-off', component: WeekOffComponent },
  { path: 'emp-leave-entry', component: EmpLeaveEntryComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AttedanceRoutingModule { }
