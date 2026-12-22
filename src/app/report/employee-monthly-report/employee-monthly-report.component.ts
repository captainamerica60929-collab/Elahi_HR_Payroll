import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-employee-monthly-report',
  templateUrl: './employee-monthly-report.component.html',
  styleUrls: ['./employee-monthly-report.component.scss']
})
export class EmployeeMonthlyReportComponent implements OnInit {

  constructor(public appservice: AppService, private toastr: ToastrService) {
    this.initDateRange();
    this.get_Employee_Monthly_Reports();
  }

  initDateRange() {
    const to = this.appservice.T_Date ? new Date(this.appservice.T_Date) : new Date();
    const from = new Date(to.getFullYear(), to.getMonth() - 1, to.getDate());
    if (from.getMonth() === to.getMonth()) {
      from.setDate(0);
    }
    const format = (d: Date) => {
      const year = d.getFullYear();
      const month = (d.getMonth() + 1).toString().padStart(2, '0');
      const day = d.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.appservice.S_To = format(to);
    this.appservice.S_From = format(from);
  }

  Employee_Monthly_Rows = [];
  get_Employee_Monthly_Reports() {
    if (!this.appservice.S_From || !this.appservice.S_To) {
      this.toastr.warning('Please select both From Date and To Date', 'Warning');
      return;
    }
    if (this.appservice.S_From > this.appservice.S_To) {
      this.toastr.error('From Date cannot be greater than To Date', 'Validation Error');
      return;
    }

    this.appservice.isload = true;
    this.appservice.get("Api/Reports/get_Employee_Monthly_Reports?Date=" + this.appservice.S_From + "&From=" + this.appservice.S_From + "&To=" + this.appservice.S_To + "&branch=" + this.appservice.filter_branch + "&Department=" + (this.appservice.S_Department || 'All') + "&Shift=" + (this.appservice.Shift || 'All') + "&Type=" + (this.appservice.S_Type || '0')).subscribe(
      (res: any) => {
        this.Employee_Monthly_Rows = JSON.parse(res).record;
        this.appservice.isload = false;
      },
      () => {
        this.appservice.isload = false;
      }
    );
  }

  Employee_Monthly_Rows_Export = [
    { Field: 'Code', Name: 'Code', Align: "", Type: "text" },
    { Field: 'Name', Name: 'Name', Align: "", Type: "text" },
    { Field: 'Designation', Name: 'Designation', Align: "", Type: "text" },
    { Field: 'Department', Name: 'Department', Align: "", Type: "text" },
    { Field: 'Category', Name: 'Category', Align: "", Type: "text" },
    { Field: 'Total_Days', Name: 'Total Days', Align: "", Type: "text" },
    { Field: 'Present_Days', Name: 'Present Days', Align: "", Type: "text" },
    { Field: 'SunDays', Name: 'SunDays', Align: "", Type: "text" },
    { Field: 'HoliDays', Name: 'HoliDays', Align: "", Type: "text" },
    { Field: 'Absent_Days', Name: 'Absent_Days', Align: "", Type: "text" },
    { Field: 'LateMin', Name: 'LateMin', Align: "", Type: "text" },
    { Field: 'OTMin', Name: 'OTMin', Align: "", Type: "text" },

  ];

  export_excel() {
    if (this.appservice.S_From > this.appservice.S_To) {
      this.toastr.error('From Date cannot be greater than To Date', 'Validation Error');
      return;
    }
    this.appservice.Excel_Data.Header = this.Employee_Monthly_Rows_Export;
    this.appservice.Excel_Data.items = this.Employee_Monthly_Rows;
    this.appservice.export_excel();
    // window.open(this.appservice.Server_URL + "report/get_Daily_Attedance_Details_Excel?Date=" + this.appservice.T_Date + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift + "&Company=" + this.appservice.Company, "_blank");
  }
  public Daily_Attedance_Details_GF = ['Code', 'Name', 'Outtime', 'Intime', 'Shift', 'Status', 'lateMinCome', 'EarlyMinCome', 'LateGo', 'EarliarGo', 'WorkMin'];
  ngOnInit(): void {
  }

}
