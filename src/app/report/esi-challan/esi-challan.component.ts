import { Component } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-esi-challan',
  templateUrl: './esi-challan.component.html',
  styleUrls: ['./esi-challan.component.scss']
})
export class EsiChallanComponent {
  constructor(private toastr: ToastrService, public appservice: AppService, private datePipe: DatePipe) {}

  esiChallanDetails: any[] = [];
  totals: any = {};
  fromMonth: string;
  toMonth: string;
  selectedCompany: string;

  getESIChallanDetails() {
    this.appservice.isload = true;
    this.appservice.get(`Api/Reports/get_ESI_Challan_Details?FromMonth=${this.fromMonth}&ToMonth=${this.toMonth}&Company=${this.selectedCompany}`)
      .subscribe((res: any) => {
        this.esiChallanDetails = JSON.parse(res).record;
        this.calculateTotals();
        this.appservice.isload = false;
      }, (error) => {
        this.toastr.error('Failed to load ESI Challan details.', 'Error');
        this.appservice.isload = false;
      });
  }

  calculateTotals() {
    this.totals = {
      Total_Wages: 0,
      Employee_Contribution: 0,
      Employer_Contribution: 0,
      Total_Contribution: 0
    };

    this.esiChallanDetails.forEach(item => {
      this.totals.Total_Wages += parseFloat(item.Total_Wages) || 0;
      this.totals.Employee_Contribution += parseFloat(item.Employee_Contribution) || 0;
      this.totals.Employer_Contribution += parseFloat(item.Employer_Contribution) || 0;
      this.totals.Total_Contribution += parseFloat(item.Total_Contribution) || 0;
    });
  }

  exportExcel() {
    const url = `${this.appservice.Server_URL}report/get_ESI_Challan_Details_Excel?FromMonth=${this.fromMonth}&ToMonth=${this.toMonth}&Company=${this.selectedCompany}`;
    window.open(url, "_blank");
  }

  public esiChallanFields = ['Emp_Code', 'Name', 'ESI_No', 'Total_Wages', 'Employee_Contribution', 'Employer_Contribution', 'Total_Contribution', 'Department', 'Designation', 'Paying_Month'];

  ngOnInit(): void {
    const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
    this.fromMonth = currentMonth;
    this.toMonth = currentMonth;
    this.selectedCompany = this.appservice.Company;
  }
}
