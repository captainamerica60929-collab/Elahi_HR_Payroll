import { Component } from '@angular/core';
import { AppService } from 'src/app/app.service';

@Component({
  selector: 'app-daily-attedance-details',
  templateUrl: './daily-attedance-details.component.html',
  styleUrls: ['./daily-attedance-details.component.scss']
})
export class DailyAttedanceDetailsComponent {

  constructor(public appservice: AppService) {
    this.get_Daily_Attedance_Details();
  }
  Daily_Attedance_Details_Rows = [];
  get_Daily_Attedance_Details() {
    this.appservice.isload = true;
    this.appservice.get("Api/Reports/get_Daily_Attedance_Details?Date=" + this.appservice.T_Date + "&branch=" + this.appservice.filter_branch + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift + "&Type=" + this.appservice.S_Type).subscribe(
      (res: any) => {
        this.Daily_Attedance_Details_Rows = JSON.parse(res).record;
        this.appservice.isload = false;
      },
      () => {
        this.appservice.isload = false;
      }
    );
  }

  Daily_Attedance_Details_Export = [
    { Field: 'Code', Name: 'Code', Align: "", Type: "text" },
    { Field: 'Name', Name: 'Name          ', Align: "", Type: "text" },
    { Field: 'Department', Name: 'Department', Align: "", Type: "text" },
    { Field: 'Outtime', Name: 'Outtime', Align: "", Type: "text" },
    { Field: 'Intime', Name: 'Intime', Align: "", Type: "text" },
    { Field: 'WorkMin', Name: 'WorkMin', Align: "", Type: "text" },
    { Field: 'Punches', Name: 'Punches                 ', Align: "", Type: "text" },
    { Field: 'Status', Name: 'Status', Align: "", Type: "text" },

  ];


  export_excel(data) {
    this.appservice.Excel_Data.Header = this.Daily_Attedance_Details_Export;
    this.appservice.Excel_Data.items = this.appservice.filteredValue(data);
    this.appservice.Excel_Data.Report_Name = "Daily Attedance Details";
    this.appservice.Excel_Data.FileName = "Daily_Attedance_Details";
    this.appservice.export_excel();

  }


  export_pdf(data) {
    this.appservice.Excel_Data.Total_Row = "Total Rows : " + this.appservice.length_of(data);
    this.appservice.Excel_Data.Header = this.Daily_Attedance_Details_Export;
    this.appservice.Excel_Data.items = this.appservice.filteredValue(data);
    this.appservice.Excel_Data.Report_Name = "Daily Attedance Details";
    this.appservice.Excel_Data.FileName = "Daily_Attedance_Details";
    this.appservice.export_pdf();
  }

  export_excel_() {
    // this.appservice.Excel_Data.Header=this.Daily_Attedance_Details_Export;
    // this.appservice.Excel_Data.items=this.Daily_Attedance_Details_Rows;
    // this.appservice.export_excel();
    window.open(this.appservice.Server_URL + "report/get_Daily_Attedance_Details_Excel?Date=" + this.appservice.T_Date + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift + "&Company=" + this.appservice.Company, "_blank");
  }
  public Daily_Attedance_Details_GF = ['Code', 'Name', 'Outtime', 'Intime', 'Shift', 'Status', 'lateMinCome', 'EarlyMinCome', 'LateGo', 'EarliarGo', 'WorkMin'];
  ngOnInit(): void {
  }
}
