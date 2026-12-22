import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TransactionRoutingModule } from './transaction-routing.module';
import { TransactionComponent } from './transaction.component';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { InputSwitchModule } from 'primeng/inputswitch';
import { WebcamModule } from 'ngx-webcam';
import { HolidayDetailsComponent } from './holiday-details/holiday-details.component';
import { EmployeeEvaluationComponent } from './employee-evaluation/employee-evaluation.component';
import { EvaluationEntryComponent } from './evaluation-entry/evaluation-entry.component';

@NgModule({
  declarations: [TransactionComponent, HolidayDetailsComponent, EmployeeEvaluationComponent, EvaluationEntryComponent, 
  ],
  imports: [
    CommonModule,
    TransactionRoutingModule,
    SharedModule,
    WebcamModule,
    FormsModule,
    InputSwitchModule,


  ]
})
export class TransactionModule { }
