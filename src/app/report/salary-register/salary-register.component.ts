import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-salary-register',
  templateUrl: './salary-register.component.html',
  styleUrls: ['./salary-register.component.scss']
})
export class SalaryRegisterComponent implements OnInit {

  ToMonth
  FromMonth
  constructor(private toastr: ToastrService, public appservice: AppService, private datePipe: DatePipe) {}

  monthlySalaryDetails: any[] = [];
  totals: any = {};

  getMonthlySalaryDetails() {
    this.appservice.isload = true;
    this.appservice.get(`Api/Reports/getSalaryRegister?FromMonth=${this.FromMonth}&ToMonth=${this.ToMonth}&Company=${this.appservice.Company}`)
      .subscribe((res: any) => {
        this.monthlySalaryDetails = JSON.parse(res).record;
        this.calculateTotals();
        this.appservice.isload = false;
      }, (error) => {
        this.toastr.error('Failed to load Salary Register details.', 'Error');
        this.appservice.isload = false;
      });
  }

  calculateTotals() {
    this.totals = {
      Total_Gross: 0,
      Total_Salary: 0,
      F_Basic: 0,
      F_HRA: 0,
      F_PF: 0,
      D_PF: 0,
      Take_Home: 0
    };

    this.monthlySalaryDetails.forEach(item => {
      this.totals.Total_Gross += parseFloat(item.Total_Gross) || 0;
      this.totals.Total_Salary += parseFloat(item.Total_Salary) || 0;
      this.totals.F_Basic += parseFloat(item.F_Basic) || 0;
      this.totals.F_HRA += parseFloat(item.F_HRA) || 0;
      this.totals.F_PF += parseFloat(item.F_PF) || 0;
      this.totals.D_PF += parseFloat(item.D_PF) || 0;
      this.totals.Take_Home += parseFloat(item.Take_Home) || 0;
    });
  }

  exportExcel() {
    const fromMonth = this.FromMonth;
    const toMonth = this.ToMonth;
    const url = `${this.appservice.Server_URL}report/get_SalaryRegister_Excel?FromMonth=${fromMonth}&ToMonth=${toMonth}&Company=${this.appservice.Company}`;
    window.open(url, "_blank");
  }

  public salaryRegisterFields = ['Code', 'Name', 'Department', 'Designation', 'PF_No', 'ESI_No', 'UAN', 'Total_Gross', 'Total_Salary', 'F_Basic', 'F_HRA', 'F_PF', 'D_PF', 'Take_Home', 'Paying_Month', 'Paid_Date', 'Bank_Name', 'Accout_Number'];

  ngOnInit(): void {
    const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
    this.FromMonth = currentMonth;
    this.ToMonth = currentMonth;
    this.getMonthlySalaryDetails();  // Fetch the details on component initialization
  }

}
