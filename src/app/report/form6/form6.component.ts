import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-form6',
  templateUrl: './form6.component.html',
  styleUrls: ['./form6.component.scss']
})
export class Form6Component implements OnInit {

  constructor(private toastr: ToastrService, public appservice: AppService, private datePipe: DatePipe) {}

  monthlySalaryDetails: any[] = [];
  totals: any = {};
  fromMonth: string;
  toMonth: string;
  selectedCompany: string;

  getEPFDetails() {
    this.appservice.isload = true;
    this.appservice.get(`Api/Reports/get_EPF_From6_Details?FromMonth=${this.fromMonth}&ToMonth=${this.toMonth}&Company=${this.selectedCompany}`)
      .subscribe((res: any) => {
        this.monthlySalaryDetails = JSON.parse(res).record;
        this.calculateTotals();
        this.appservice.isload = false;
      }, (error) => {
        this.toastr.error('Failed to load EPF details.', 'Error');
        this.appservice.isload = false;
      });
  }

  calculateTotals() {
    this.totals = {
      Total_Gross: 0,
      F_PF: 0,
      D_PF: 0,
      Take_Home: 0
    };

    this.monthlySalaryDetails.forEach(item => {
      this.totals.Total_Gross += parseFloat(item.Total_Gross) || 0;
      this.totals.F_PF += parseFloat(item.F_PF) || 0;
      this.totals.D_PF += parseFloat(item.D_PF) || 0;
      this.totals.Take_Home += parseFloat(item.Take_Home) || 0;
    });
  }

  exportExcel() {
    const url = `${this.appservice.Server_URL}report/get_EPF_From6_Details_Excel?FromMonth=${this.fromMonth}&ToMonth=${this.toMonth}&Company=${this.selectedCompany}`;
    window.open(url, "_blank");
  }

  public epfFields = ['Emp_Code', 'Name', 'PF_No', 'ESI_No', 'UAN', 'Paying_Month', 'Total_Gross', 'F_PF', 'D_PF', 'Take_Home', 'Paid_Date', 'Department', 'Designation', 'Bank_Name', 'Accout_Number'];

  ngOnInit(): void {
    const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
    this.fromMonth = currentMonth;
    this.toMonth = currentMonth;
    // Assuming 'selectedCompany' is populated from the app service or another source.
    this.selectedCompany = this.appservice.Company;
  }
}
