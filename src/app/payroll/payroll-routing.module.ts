import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LoanEntryComponent } from './loan-entry/loan-entry.component';
import { PaySlipGenerationComponent } from './pay-slip-generation/pay-slip-generation.component';
import { AdvanceEntryComponent } from './advance-entry/advance-entry.component';
import { SalaryDeductionComponent } from './salary-deduction/salary-deduction.component';
import { AdditionalSalaryComponent } from './additional-salary/additional-salary.component';

const routes: Routes = [
  { path: 'loan-entry', component: LoanEntryComponent },
  { path: 'pay-slip-generation', component: PaySlipGenerationComponent },
  { path: 'advance-entry', component: AdvanceEntryComponent },
  { path: 'salary-deduction', component: SalaryDeductionComponent },
  { path: 'additional-salary', component: AdditionalSalaryComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PayrollRoutingModule { }
