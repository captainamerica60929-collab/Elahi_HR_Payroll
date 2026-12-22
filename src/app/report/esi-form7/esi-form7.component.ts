import { Component } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-esi-form7',
  templateUrl: './esi-form7.component.html',
  styleUrls: ['./esi-form7.component.scss']
})
export class EsiForm7Component {
  constructor(private toastr: ToastrService, public appservice: AppService, private datePipe: DatePipe) {}

  esiForm7Details: any[] = [];
  totals: any = {};
  fromMonth: string;
  toMonth: string;
  selectedCompany: string;

  getESIDetails() {
    this.appservice.isload = true;
    this.appservice.get(`Api/Reports/get_ESI_Form7_Details?FromMonth=${this.fromMonth}&ToMonth=${this.toMonth}&Company=${this.selectedCompany}`)
      .subscribe((res: any) => {
        this.esiForm7Details = JSON.parse(res).record;
        this.calculateTotals();
        this.appservice.isload = false;
      }, (error) => {
        this.toastr.error('Failed to load ESI details.', 'Error');
        this.appservice.isload = false;
      });
  }

  calculateTotals() {
    this.totals = {
      Total_Gross: 0,
      F_ESI: 0,
      D_ESI: 0,
      Take_Home: 0
    };

    this.esiForm7Details.forEach(item => {
      this.totals.Total_Gross += parseFloat(item.Total_Gross) || 0;
      this.totals.F_ESI += parseFloat(item.F_ESI) || 0;
      this.totals.D_ESI += parseFloat(item.D_ESI) || 0;
      this.totals.Take_Home += parseFloat(item.Take_Home) || 0;
    });
  }

  export_excel() {
    const url = `${this.appservice.Server_URL}report/get_ESI_Form7_Details_Excel?FromMonth=${this.fromMonth}&ToMonth=${this.toMonth}&Company=${this.selectedCompany}`;
    window.open(url, "_blank");
  }

  public esiFields = ['Emp_Code', 'Name', 'ESI_No', 'Paying_Month', 'Total_Gross', 'F_ESI', 'D_ESI', 'Take_Home', 'Paid_Date', 'Department', 'Designation', 'Bank_Name', 'Account_Number'];

  ngOnInit(): void {
    const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
    this.fromMonth = currentMonth;
    this.toMonth = currentMonth;
    this.selectedCompany = this.appservice.Company;
  }
}
