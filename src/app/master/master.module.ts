import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MasterRoutingModule } from './master-routing.module';
import { MasterComponent } from './master.component';
 import { SharedModule } from '../shared/shared.module';
 import { FormsModule } from '@angular/forms';
import { WebcamModule } from 'ngx-webcam';
import { CalendarModule } from 'primeng/calendar';
import { EmployeeDetailsComponent } from './employee-details/employee-details.component';
import { AddEmployeeComponent } from './add-employee/add-employee.component';
import { AddReferenceComponent } from './add-reference/add-reference.component';
import { AddQuestionComponent } from './add-question/add-question.component';
import { QuestionDetailsComponent } from './question-details/question-details.component';
import { EmployeeUploadComponent } from './employee-upload/employee-upload.component';
import { ShiftMasterComponent } from './shift-master/shift-master.component';
import { AddShiftComponent } from './add-shift/add-shift.component';
import { SalaryPercentageMasterComponent } from './salary-percentage-master/salary-percentage-master.component';
import { AddSalaryPercentageComponent } from './add-salary-percentage/add-salary-percentage.component';
import { CLELMasterComponent } from './CL_EL_Entry_Master/cl-el-master/cl-el-master.component';
import { ExcelUploadComponent } from './Excel_upload_Weekoff/excel-upload/excel-upload.component';
import { LeaveEntryComponent } from './Leave-Entry-Master/leave-entry/leave-entry.component';



@NgModule({
  declarations: [MasterComponent, EmployeeDetailsComponent, AddEmployeeComponent, AddReferenceComponent, AddQuestionComponent, QuestionDetailsComponent, EmployeeUploadComponent, ShiftMasterComponent, AddShiftComponent, SalaryPercentageMasterComponent, AddSalaryPercentageComponent, CLELMasterComponent, ExcelUploadComponent, LeaveEntryComponent, 
  ],
  imports: [
    CommonModule,
   FormsModule,
   WebcamModule,
    MasterRoutingModule,
    SharedModule,
    CalendarModule,
   

  ]
})
export class MasterModule { }