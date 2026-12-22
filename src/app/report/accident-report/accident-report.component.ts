import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-accident-report',
  templateUrl: './accident-report.component.html',
  styleUrls: ['./accident-report.component.scss']
})
export class AccidentReportComponent implements OnInit {

  accidentReportDetails: any[] = [];
  totals: any = {};
  fromMonth: string;
  toMonth: string;
  selectedCompany: string;

  constructor(private toastr: ToastrService, public appservice: AppService, private datePipe: DatePipe) {}

  ngOnInit(): void {
    const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
    this.fromMonth = currentMonth;
    this.toMonth = currentMonth;
    this.selectedCompany = this.appservice.Company;
  }

  getAccidentReportDetails() {
    this.appservice.isload = true;
    const url = `Api/Reports/get_Accident_Report_Details?FromDate=${this.fromMonth}&ToDate=${this.toMonth}&Company=${this.selectedCompany}`;
    
    this.appservice.get(url).subscribe((res: any) => {
      this.accidentReportDetails = JSON.parse(res).record;
      this.calculateTotals();
      this.appservice.isload = false;
    }, (error) => {
      this.toastr.error('Failed to load accident report details.', 'Error');
      this.appservice.isload = false;
    });
  }

  calculateTotals() {
    this.totals = {
      Total_Accidents: 0,
      Total_Injuries: 0,
      Total_Days_Lost: 0,
      Total_Compensation: 0
    };

    this.accidentReportDetails.forEach(item => {
      this.totals.Total_Accidents += parseFloat(item.Total_Accidents) || 0;
      this.totals.Total_Injuries += parseFloat(item.Total_Injuries) || 0;
      this.totals.Total_Days_Lost += parseFloat(item.Total_Days_Lost) || 0;
      this.totals.Total_Compensation += parseFloat(item.Total_Compensation) || 0;
    });
  }

  exportExcel() {
    const url = `${this.appservice.Server_URL}report/get_Accident_Report_Details_Excel?FromDate=${this.fromMonth}&ToDate=${this.toMonth}&Company=${this.selectedCompany}`;
    window.open(url, "_blank");
  }

  public accidentReportFields = [
    'Accident_ID', 'Emp_Code', 'Emp_Name', 'Accident_Date', 'Injury_Type', 
    'Days_Lost', 'Compensation_Amount', 'Department', 'Designation'
  ];
}
