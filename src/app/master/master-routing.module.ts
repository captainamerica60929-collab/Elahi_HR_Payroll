import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MasterComponent } from './master.component';
import { EmployeeDetailsComponent } from './employee-details/employee-details.component';
import { AddEmployeeComponent } from './add-employee/add-employee.component';
import { ReferenceDetailsComponent } from './reference-details/reference-details.component';
import { AddReferenceComponent } from './add-reference/add-reference.component';
import { AddQuestionComponent } from './add-question/add-question.component';
import { QuestionDetailsComponent } from './question-details/question-details.component';
import { EmployeeUploadComponent } from './employee-upload/employee-upload.component';
import { ShiftMasterComponent } from './shift-master/shift-master.component';
import { AddShiftComponent } from './add-shift/add-shift.component';
import { SalaryPercentageMasterComponent } from './salary-percentage-master/salary-percentage-master.component';
import { AddSalaryPercentageComponent } from './add-salary-percentage/add-salary-percentage.component';
import { ExcelUploadComponent } from './Excel_upload_Weekoff/excel-upload/excel-upload.component';
import { LeaveEntryComponent } from './Leave-Entry-Master/leave-entry/leave-entry.component';
import { ExcelUploadLeaveentryComponent } from '../attedance/Excel-Upload-for-LeaveEntry/excel-upload-leaveentry/excel-upload-leaveentry.component';
const routes: Routes = [
  { path: '', component: MasterComponent }, 
  { path: 'add-shift', component: AddShiftComponent },
  { path: 'shift-details', component: ShiftMasterComponent },
  { path: 'add-salary-percentage', component: AddSalaryPercentageComponent },
  { path: 'salary-percentage-details', component: SalaryPercentageMasterComponent },

  { path: 'employee-details', component: EmployeeDetailsComponent },
  { path: 'add-employee', component: AddEmployeeComponent },
  { path: 'reference-details', component: ReferenceDetailsComponent },
  { path: 'add-reference', component: AddReferenceComponent },
  { path: 'add-question', component: AddQuestionComponent },
  { path: 'question-details', component: QuestionDetailsComponent },
  { path: 'employee-upload', component: EmployeeUploadComponent },
  { path: 'weekoff-upload', component: ExcelUploadComponent },
  { path: 'leave-entry', component: LeaveEntryComponent },
  { path: 'CL-E-Upload', component: ExcelUploadLeaveentryComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MasterRoutingModule { }
