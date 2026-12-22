import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';
import { CalendarModule } from 'primeng/calendar';

@Component({
  selector: 'app-date-wise-leave',
  templateUrl: './date-wise-leave.component.html',
  styleUrls: ['./date-wise-leave.component.scss']
})
export class DateWiseLeaveComponent implements OnInit {

  scrollHeight: string = '350px';
  T_Date
  constructor( private toastr: ToastrService, public http: HttpClient,public appservice: AppService) 
  {
   this.T_Date=new Date(appservice.T_Date);
   this.From_Date=this.appservice.T_Date;
   this.To_Date=this.appservice.T_Date;
  // this.get_Daily_Attedance_Details();
  
   this.get_Employee_Details();
  }
public Department="";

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
    console.log(this.Department);
    this.appservice.isload = true;
    this.Employee_Details_Row=[];
    
    this.appservice.get("Api/Master/Get_Employee_code_on_Department?branch="+this.appservice.filter_branch+"&Department=" + this.Department).subscribe((res: any) => {
    this.Employee_Details_Row = JSON.parse(res).record;
  
    this.appservice.isload = false;
    });
  }
public Employee_Punch_Rows = [];
public Employee_Punch_Count = 0;
public Summary_Row=[];
public From_Date:any;
public To_Date:any;
get_Emp_Punch_Details() {
  this.appservice.isload = true;
  this.Employee_Punch_Rows=[];
  this.Employee_Punch_Count = 0;
  this.Late_Punch=false;
 var Month=this.appservice.get_dt(this.T_Date)
  this.appservice.get("Api/Reports/Get_Leave_Punch_Details?Fromdate=" + this.From_Date + "&Todate=" + this.To_Date + "&branch=" + this.appservice.filter_branch + "&Department=" + this.appservice.S_Department + "&EMP=" + this.appservice.S_Employee_Code).subscribe((res: any) => {
  this.Employee_Punch_Rows = JSON.parse(res).record;
  try{
    this.Employee_Punch_Count=this.Employee_Punch_Rows.length;

  }catch{}


  this.Summary_Row = [];

  var Item = [...new Set(this.Employee_Punch_Rows.map(item => item.Status))];
  this.Summary_Row = [];
  for (let data of Item) {
    var count = [...new Set((this.Employee_Punch_Rows.filter(e => e.Status == data)).map(item => item.Date))].length;
    this.Summary_Row.push({ Status: data, Qty: count })
   
  }
  this.appservice.isload = false;
  });
}
get_Overall_Details() {
  this.appservice.isload = true;
  this.Employee_Punch_Rows=[];
  this.Employee_Punch_Count = 0;
  this.Late_Punch=false;
 var Month=this.appservice.get_dt(this.T_Date)
  this.appservice.get("Api/Reports/Get_Leave_Punch_Details?Fromdate=" + this.From_Date + "&Todate=" + this.To_Date + "&branch=" + this.appservice.filter_branch + "&Department=" + this.appservice.S_Department + "&EMP=" + this.appservice.S_Employee_Code).subscribe((res: any) => {
  this.Employee_Punch_Rows = JSON.parse(res).record;
  try{
    this.Employee_Punch_Count=this.Employee_Punch_Rows.length;

  }catch{}


  this.Summary_Row = [];

  var Item = [...new Set(this.Employee_Punch_Rows.map(item => item.Status))];
  this.Summary_Row = [];
  for (let data of Item) {
    var count = [...new Set((this.Employee_Punch_Rows.filter(e => e.Status == data)).map(item => item.Date))].length;
    this.Summary_Row.push({ Status: data, Qty: count })
   
  }
  this.appservice.isload = false;
  });
}
public Late_Punch:boolean=false;
get_Emp_Late_Punch_Details() {
  this.appservice.isload = true;
  this.Employee_Punch_Rows=[];
  this.Employee_Punch_Count = 0;
  this.Late_Punch=true;
 var Month=this.appservice.get_dt(this.T_Date)
  this.appservice.get("Api/Reports/Get_LatePunch_Details?Fromdate=" + this.From_Date + "&Todate=" + this.To_Date + "&branch=" + this.appservice.filter_branch + "&Department=" + this.appservice.S_Department + "&EMP=" + this.appservice.S_Employee_Code).subscribe((res: any) => {
  this.Employee_Punch_Rows = JSON.parse(res).record;
  try{
    this.Employee_Punch_Count=this.Employee_Punch_Rows.length;

  }catch{}


  this.Summary_Row = [];

  var Item = [...new Set(this.Employee_Punch_Rows.map(item => item.Status))];
  this.Summary_Row = [];
  for (let data of Item) {
    var count = [...new Set((this.Employee_Punch_Rows.filter(e => e.Status == data)).map(item => item.Date))].length;
    this.Summary_Row.push({ Status: data, Qty: count })
   
  }
  this.appservice.isload = false;
  });
}

  Employee_Punch_Details_Export = [
    { Field: 'Date', Name: 'Date     ', Align: "",Type:"Date" },
    { Field: 'Punches', Name: 'Punches                        ', Align: "",Type:"text"  },
    { Field: 'Hours', Name: 'Hours', Align: "" ,Type:"text" },
    { Field: 'Minutes', Name: 'Minutes', Align: "" ,Type:"text" },
    { Field: 'Status', Name: 'Status', Align: "" ,Type:"text" },

  ];

Print_PDF()
{
  var Employee_Name = "";
  try{
    Employee_Name = this.Employee_Details_Row.filter(e => e.emp_code == this.appservice.S_Employee_Code)[0].emp_name;
  }catch{}
  this.appservice.Excel_Data.Total_Row= "Total Rows : "+this.Employee_Punch_Rows.length;
  this.appservice.Excel_Data.Header=this.Employee_Punch_Details_Export;
  this.appservice.Excel_Data.items=this.Employee_Punch_Rows;
  this.appservice.Excel_Data.Report_Name="Employee Punch Details \n "+Employee_Name;
  this.appservice.Excel_Data.FileName="Employee_Punch_Details";
  this.appservice.export_pdf();
//  var Month=this.appservice.get_dt(this.T_Date)
//  window.open(this.appservice.Server_URL + "report/Print_Emp_Punch_PDF?Month="+Month+"&Company=" + this.appservice.Company+"&Emp_Code="+this.appservice.S_Employee_Code );

}


  Print_Monthly_Slip() {
    var Month = this.appservice.get_dt(this.T_Date)
    window.open(this.appservice.Server_URL + "report/print_employee?Date=" + Month +"&Employee_Code=" + this.appservice.S_Employee_Code+"&branch=" + this.appservice.filter_branch+ "&Company=" + this.appservice.Company);
  }

  ngOnInit(): void {
  }

}
