import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-epf-challan',
  templateUrl: './epf-challan.component.html',
  styleUrls: ['./epf-challan.component.scss']
})
export class EpfChallanComponent implements OnInit {

  FromMonth: string;
  ToMonth: string;

  constructor(private toastr: ToastrService, public appservice: AppService, private datePipe: DatePipe) {}

  monthlySalaryDetails: any[] = [];
  totals: any = {};

  getMonthlySalaryDetails() {
    this.appservice.isload = true;
    this.appservice.get(`Api/Reports/getEPFChallan?FromMonth=${this.FromMonth}&ToMonth=${this.ToMonth}&Company=${this.appservice.Company}`)
      .subscribe((res: any) => {
        this.monthlySalaryDetails = JSON.parse(res).record;
        this.calculateTotals();
        this.appservice.isload = false;
      }, (error) => {
        this.toastr.error('Failed to load EPF Challan details.', 'Error');
        this.appservice.isload = false;
      });
  }

  calculateTotals() {
    this.totals = {
      EmployerPFContribution: 0,
      EmployeePFContribution: 0,
      TotalPFContribution: 0,
      EmployerESICContribution: 0,
      EmployeeESICContribution: 0,
      TotalESICContribution: 0
    };

    this.monthlySalaryDetails.forEach(item => {
      this.totals.EmployerPFContribution += parseFloat(item.EmployerPFContribution) || 0;
      this.totals.EmployeePFContribution += parseFloat(item.EmployeePFContribution) || 0;
      this.totals.TotalPFContribution += parseFloat(item.TotalPFContribution) || 0;
      this.totals.EmployerESICContribution += parseFloat(item.EmployerESICContribution) || 0;
      this.totals.EmployeeESICContribution += parseFloat(item.EmployeeESICContribution) || 0;
      this.totals.TotalESICContribution += parseFloat(item.TotalESICContribution) || 0;
    });
  }

  exportExcel() {
    const fromMonth = this.FromMonth;
    const toMonth = this.ToMonth;
    const url = `${this.appservice.Server_URL}report/get_EPFChallan_Excel?FromMonth=${fromMonth}&ToMonth=${toMonth}&Company=${this.appservice.Company}`;
    window.open(url, "_blank");
  }

  public epfChallanFields = ['EmployeeCode', 'EmployeeName', 'PFNumber', 'EmployerPFContribution', 'EmployeePFContribution', 'TotalPFContribution', 'EmployerESICContribution', 'EmployeeESICContribution', 'TotalESICContribution', 'WageMonth'];

  ngOnInit(): void {
    const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
    this.FromMonth = currentMonth;
    this.ToMonth = currentMonth;
    this.getMonthlySalaryDetails();  // Fetch the details on component initialization
  }
}
