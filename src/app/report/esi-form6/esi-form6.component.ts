import { Component } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-esi-form6',
  templateUrl: './esi-form6.component.html',
  styleUrls: ['./esi-form6.component.scss']
})
export class EsiForm6Component {
  constructor(private toastr: ToastrService, public appservice: AppService, private datePipe: DatePipe) {}

  esiForm6Details: any[] = [];
  totals: any = {};
  fromMonth: string;
  toMonth: string;
  selectedCompany: string;

  getESIForm6Details() {
    this.appservice.isload = true;
    this.appservice.get(`Api/Reports/get_ESI_Form6_Details?FromMonth=${this.fromMonth}&ToMonth=${this.toMonth}&Company=${this.selectedCompany}`)
      .subscribe((res: any) => {
        this.esiForm6Details = JSON.parse(res).record;
        this.calculateTotals();
        this.appservice.isload = false;
      }, (error) => {
        this.toastr.error('Failed to load ESI Form 6 details.', 'Error');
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

    this.esiForm6Details.forEach(item => {
      this.totals.Total_Wages += parseFloat(item.Total_Wages) || 0;
      this.totals.Employee_Contribution += parseFloat(item.Employee_Contribution) || 0;
      this.totals.Employer_Contribution += parseFloat(item.Employer_Contribution) || 0;
      this.totals.Total_Contribution += parseFloat(item.Total_Contribution) || 0;
    });
  }

  exportExcel() {
    const url = `${this.appservice.Server_URL}report/get_ESI_Form6_Details_Excel?FromMonth=${this.fromMonth}&ToMonth=${this.toMonth}&Company=${this.selectedCompany}`;
    window.open(url, "_blank");
  }

  public esiForm6Fields = ['Emp_Code', 'Name', 'ESI_No', 'Total_Wages', 'Employee_Contribution', 'Employer_Contribution', 'Total_Contribution', 'Department', 'Designation', 'Paying_Month'];

  ngOnInit(): void {
    const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
    this.fromMonth = currentMonth;
    this.toMonth = currentMonth;
    this.selectedCompany = this.appservice.Company;
  }
}
