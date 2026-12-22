import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';

@Component({
  selector: 'app-employee-punch',
  templateUrl: './employee-punch.component.html',
  styleUrls: ['./employee-punch.component.scss']
})
export class EmployeePunchComponent implements OnInit {

  constructor(public appservice: AppService) {
    this.get_Employee_punch();
  }
  Employee_punch_Rows = [];
  get_Employee_punch() {
    this.appservice.isload = true;
    this.appservice.get("Api/Reports/get_Employee_punch?Date=" + this.appservice.T_Date + "&branch=" + this.appservice.filter_branch + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift + "&Type=" + this.appservice.S_Type).subscribe(
      (res: any) => {
        this.Employee_punch_Rows = JSON.parse(res).record;
        this.appservice.isload = false;
      },
      () => {
        this.appservice.isload = false;
      }
    );
  }

  Employee_punch_Rows_Export = [
    { Field: 'Code', Name: 'Code ', Align: "", Type: "text" },
    { Field: 'Name', Name: 'Name            ', Align: "", Type: "text" },
    { Field: 'Designation', Name: 'Designation', Align: "", Type: "text" },
    { Field: 'Category', Name: 'Category', Align: "", Type: "text" },
    { Field: 'Outtime', Name: 'Outtime', Align: "", Type: "text" },
    { Field: 'Intime', Name: 'Intime ', Align: "", Type: "text" },
    { Field: 'WorkHours', Name: 'Working', Align: "", Type: "text" },
    { Field: 'Punches', Name: 'Punches                ', Align: "", Type: "text" },
    { Field: 'Status', Name: 'Status ', Align: "", Type: "text" },

  ];


  export_excel(data) {
    this.appservice.Excel_Data.Header = this.Employee_punch_Rows_Export;
    this.appservice.Excel_Data.items = this.appservice.filteredValue(data);
    this.appservice.Excel_Data.Report_Name = "Employee Punch Details";
    this.appservice.Excel_Data.FileName = "Employee_Punch_Details";
    this.appservice.export_excel();

  }


  export_pdf(data) {
    this.appservice.Excel_Data.Total_Row = "Total Rows : " + this.appservice.length_of(data);
    this.appservice.Excel_Data.Header = this.Employee_punch_Rows_Export;
    this.appservice.Excel_Data.items = this.appservice.filteredValue(data);
    this.appservice.Excel_Data.Report_Name = "Employee Punch Details";
    this.appservice.Excel_Data.FileName = "Employee_Punch_Details";
    this.appservice.export_pdf();
  }

  // export_excel() { 
  //   this.appservice.Excel_Data.Header=this.Employee_punch_Rows_Export;
  //   this.appservice.Excel_Data.items=this.Employee_punch_Rows;
  //   this.appservice.export_excel();
  //   // window.open(this.appservice.Server_URL + "report/get_Daily_Attedance_Details_Excel?Date=" + this.appservice.T_Date + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift + "&Company=" + this.appservice.Company, "_blank");
  // }
  public Daily_Attedance_Details_GF = ['Code', 'Name', 'Outtime', 'Intime', 'Shift', 'Status', 'lateMinCome', 'EarlyMinCome', 'LateGo', 'EarliarGo', 'WorkMin'];
  ngOnInit(): void {
  }

}
