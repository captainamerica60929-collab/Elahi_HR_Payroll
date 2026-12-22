import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PayrollRoutingModule } from './payroll-routing.module';
import { SharedModule } from '../shared/shared.module';
import { NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { InputSwitchModule } from 'primeng/inputswitch';
import { LoanEntryComponent } from './loan-entry/loan-entry.component';
import { PaySlipGenerationComponent } from './pay-slip-generation/pay-slip-generation.component';
import { AdvanceEntryComponent } from './advance-entry/advance-entry.component';
import { SalaryDeductionComponent } from './salary-deduction/salary-deduction.component';
import { AdditionalSalaryComponent } from './additional-salary/additional-salary.component';


@NgModule({
  declarations: [LoanEntryComponent, PaySlipGenerationComponent, AdvanceEntryComponent, SalaryDeductionComponent, AdditionalSalaryComponent],
  imports: [
    CommonModule,
    SharedModule,
    PayrollRoutingModule,
    CalendarModule,
    DropdownModule,
    InputSwitchModule,
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA,
    NO_ERRORS_SCHEMA
  ]
})
export class PayrollModule { }
