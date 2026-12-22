import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { TransactionComponent } from './transaction.component';
import { EmployeeEvaluationComponent } from './employee-evaluation/employee-evaluation.component';
import { EvaluationEntryComponent } from './evaluation-entry/evaluation-entry.component';
import { HolidayDetailsComponent } from './holiday-details/holiday-details.component';
import { CLELMasterComponent } from '../master/CL_EL_Entry_Master/cl-el-master/cl-el-master.component';
const routes: Routes = [
  { path: '', component: TransactionComponent },
  { path: 'employee-evaluation', component: EmployeeEvaluationComponent },
  { path: 'evaluation-entry', component: EvaluationEntryComponent },
  { path: 'holiday-details', component: HolidayDetailsComponent },
  { path: 'cl-el-master', component: CLELMasterComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TransactionRoutingModule { }
