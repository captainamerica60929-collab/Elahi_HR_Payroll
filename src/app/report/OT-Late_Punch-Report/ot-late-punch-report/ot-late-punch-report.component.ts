import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AppService } from 'src/app/app.service';

@Component({
  selector: 'app-ot-late-punch-report',
  templateUrl: './ot-late-punch-report.component.html',
  styleUrls: ['./ot-late-punch-report.component.scss']
})
export class OTLatePunchReportComponent   {

  constructor( public appservice: AppService) {
    this.get_Daily_Attedance_Details();
  }
  public Employee_Details_Row=[];
  get_Employee_Details() {
    this.appservice.isload = true;
    this.Employee_Details_Row=[];
    this.appservice.get("Api/Master/get_Employee_Details1?branch="+this.appservice.filter_branch).subscribe((res: any) => {
    this.Employee_Details_Row = JSON.parse(res).record;
  
    this.appservice.isload = false;
    });
  }
    get_Employee_Details_on_Department_Change() {
    
    this.appservice.isload = true;
    this.Employee_Details_Row=[];
    this.appservice.get("Api/Master/Get_Employee_code_on_Department?branch="+this.appservice.filter_branch+"&Department=" + this.appservice.S_Department).subscribe((res: any) => {
    this.Employee_Details_Row = JSON.parse(res).record;
  
    this.appservice.isload = false;
    });
  }
  Daily_Attedance_Details_Rows = [];
  get_Daily_Attedance_Details() {
    this.appservice.isload = true;
    const emp = (this.appservice.S_Employee_Code && this.appservice.S_Employee_Code !== 'All') ? this.appservice.S_Employee_Code : '0';
    this.appservice.get("Api/Reports/Get_OT_and_LatePunch_Details?Fromdate=" + this.appservice.T_Date + "&Todate=" + this.appservice.T_Date + "&branch=" + (this.appservice.filter_branch || '0') + "&Department=" + (this.appservice.S_Department || 'All') + "&EMP=" + emp).subscribe(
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
    { Field: 'Code', Name: 'Code', Align: "" ,Type:"text"},
    { Field: 'Name', Name: 'Name          ', Align: ""  ,Type:"text"},
    { Field: 'Department', Name: 'Department', Align: "" ,Type:"text" },
    { Field: 'sh_shift', Name: 'Shift', Align: "" ,Type:"text" },
    { Field: 'Intime', Name: 'Intime', Align: "" ,Type:"text" },
    { Field: 'Outtime', Name: 'Outtime', Align: "" ,Type:"text" },
    { Field: 'WorkMin', Name: 'WorkMin', Align: "" ,Type:"text" },
    { Field: 'Punches', Name: 'Punches                 ', Align: "" ,Type:"text" },
    { Field: 'Late_Minutes', Name: 'Late Min', Align: "" ,Type:"text" },
    { Field: 'OverTime', Name: 'OverTime', Align: "" ,Type:"text" },
    { Field: 'Status', Name: 'Status', Align: "" ,Type:"text" },

  ];

  
     export_excel(data)
  {
   this.appservice.Excel_Data.Header=this.Daily_Attedance_Details_Export;
   this.appservice.Excel_Data.items=this.appservice.filteredValue(data);
   this.appservice.Excel_Data.Report_Name="Daily Attedance Details";
   this.appservice.Excel_Data.FileName="Daily_Attedance_Details";
   this.appservice.export_excel();
 
  }


  export_pdf(data)
 {
  this.appservice.Excel_Data.Total_Row= "Total Rows : "+this.appservice.length_of(data);
  this.appservice.Excel_Data.Header=this.Daily_Attedance_Details_Export;
  this.appservice.Excel_Data.items=this.appservice.filteredValue(data);
  this.appservice.Excel_Data.Report_Name="Daily Attedance Details";
  this.appservice.Excel_Data.FileName="Daily_Attedance_Details";
  this.appservice.export_pdf();
  }

  export_excel_() { 
    // this.appservice.Excel_Data.Header=this.Daily_Attedance_Details_Export;
    // this.appservice.Excel_Data.items=this.Daily_Attedance_Details_Rows;
    // this.appservice.export_excel();
    window.open(this.appservice.Server_URL + "report/get_Daily_Attedance_Details_Excel?Date=" + this.appservice.T_Date + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift + "&Company=" + this.appservice.Company, "_blank");
  }
  public Daily_Attedance_Details_GF = ['Code', 'Name', 'Department', 'sh_shift', 'Outtime', 'Intime', 'Status', 'Late_Minutes', 'OverTime', 'WorkMin'];
 
}
