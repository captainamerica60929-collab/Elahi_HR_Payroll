import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-form3a',
  templateUrl: './form3a.component.html',
  styleUrls: ['./form3a.component.scss']
})
export class Form3aComponent implements OnInit {

  constructor(private toastr: ToastrService, public appservice: AppService, private datePipe: DatePipe) {}

  monthlySalaryDetails: any[] = [];
  totals: any = {};

  getMonthlySalaryDetails() {
    this.appservice.isload = true;
    this.appservice.get(`Api/Reports/get_From3A_Details?Month=${this.appservice.SelectedMonth}`)
      .subscribe((res: any) => {
        this.monthlySalaryDetails = JSON.parse(res).record;
        this.calculateTotals();
        this.appservice.isload = false;
      }, (error) => {
        this.toastr.error('Failed to load monthly salary details.', 'Error');
        this.appservice.isload = false;
      });
  }

  calculateTotals() {
    this.totals = {
      F_Basic: 0,
      F_HRA: 0,
      F_PF: 0,
      D_PF: 0,
      D_ESI: 0,
      Take_Home: 0
    };

    this.monthlySalaryDetails.forEach(item => {
      this.totals.F_Basic += parseFloat(item.F_Basic) || 0;
      this.totals.F_HRA += parseFloat(item.F_HRA) || 0;
      this.totals.F_PF += parseFloat(item.F_PF) || 0;
      this.totals.D_PF += parseFloat(item.D_PF) || 0;
      this.totals.D_ESI += parseFloat(item.D_ESI) || 0;
      this.totals.Take_Home += parseFloat(item.Take_Home) || 0;
    });
  }

  exportExcel() {
    const month = this.appservice.SelectedMonth;
    const url = `${this.appservice.Server_URL}report/get_Monthly_Salary_Details_Excel?Month=${month}&Company=${this.appservice.Company}`;
    window.open(url, "_blank");
  }

  public form3aFields = ['Emp_Code', 'Emp_Name', 'Emp_Department', 'Emp_Designation', 'F_Basic', 'F_HRA', 'F_PF', 'D_PF', 'D_ESI', 'Take_Home'];

  ngOnInit(): void {
    const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
    this.appservice.SelectedMonth = currentMonth;
  }

}
