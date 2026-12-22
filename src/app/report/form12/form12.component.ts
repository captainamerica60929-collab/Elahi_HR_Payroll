import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-form12',
  templateUrl: './form12.component.html',
  styleUrls: ['./form12.component.scss']
})
export class Form12Component implements OnInit {

  constructor(private toastr: ToastrService, public appservice: AppService, private datePipe: DatePipe) {}

  monthlySalaryDetails: any[] = [];
  totals: any = {};

  getMonthlySalaryDetails() {
    this.appservice.isload = true;
    this.appservice.get(`Api/Reports/getForm12Details?Month=${this.appservice.SelectedMonth}&Company=${this.appservice.Company}`)
      .subscribe((res: any) => {
        this.monthlySalaryDetails = JSON.parse(res).record;
        this.calculateTotals();
        this.appservice.isload = false;
      }, (error) => {
        this.toastr.error('Failed to load Form 12 details.', 'Error');
        this.appservice.isload = false;
      });
  }

  calculateTotals() {
    this.totals = {
      GrossWages: 0,
      EmployeePFContribution: 0,
      EmployerPFContribution: 0,
      TotalContributions: 0
    };

    this.monthlySalaryDetails.forEach(item => {
      this.totals.GrossWages += parseFloat(item.GrossWages) || 0;
      this.totals.EmployeePFContribution += parseFloat(item.EmployeePFContribution) || 0;
      this.totals.EmployerPFContribution += parseFloat(item.EmployerPFContribution) || 0;
      this.totals.TotalContributions += parseFloat(item.TotalContributions) || 0;
    });
  }

  exportExcel() {
    const month = this.appservice.SelectedMonth;
    const url = `${this.appservice.Server_URL}report/get_Form12_Excel?Month=${month}&Company=${this.appservice.Company}`;
    window.open(url, "_blank");
  }

  public form12Fields = ['EmployeeCode', 'EmployeeName', 'PFNumber', 'ESINumber', 'UANNumber', 'WageMonth', 'GrossWages', 'EmployeePFContribution', 'EmployerPFContribution', 'TotalContributions', 'DateOfPayment', 'Department', 'Designation', 'BankName', 'BankAccountNumber'];

  ngOnInit(): void {
    const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
    this.appservice.SelectedMonth = currentMonth;
    this.getMonthlySalaryDetails();  // Fetch the details on component initialization
  }

}
