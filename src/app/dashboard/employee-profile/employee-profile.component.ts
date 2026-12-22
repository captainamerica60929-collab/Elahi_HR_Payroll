import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-employee-profile',
  templateUrl: './employee-profile.component.html',
  styleUrls: ['./employee-profile.component.scss']
})
export class EmployeeProfileComponent  {

  T_Date;
  inputMonth;
  inputYear;
  constructor( private toastr: ToastrService, public http: HttpClient,public appservice: AppService,private datePipe: DatePipe) 
  {
   
   this.T_Date=new Date(appservice.T_Date);
   const selectedDate = new Date(this.T_Date);
   const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');

   this.appservice.SelectedMonth = currentMonth;

   this.get_Emp_Calender_Details();

   this.get_Emp_Card_Details();

  }


public Employee_Calender_Rows = [];

get_Emp_Calender_Details() {
  this.appservice.isload = true;
  this.Employee_Calender_Rows=[];
 var Month=this.appservice.get_dt(this.T_Date)
  this.appservice.get("Api/Payroll/get_Employee_Calaender?Date=" + this.appservice.SelectedMonth +"&Employee_Code=" + this.appservice.S_Employee_Code).subscribe((res: any) => {
  this.Employee_Calender_Rows = JSON.parse(res).record;
  this.appservice.isload = false;
  });
}
public Employee_Card_Rows = [];

get_Emp_Card_Details() {
  this.appservice.isload = true;
  this.Employee_Card_Rows = [];
  this.appservice.get("Api/Payroll/get_Employee_Card?Employee_Code=" + this.appservice.S_Employee_Code).subscribe((res: any) => {
    // Parse the response and transform the data format
    const data = JSON.parse(res).record;
    this.Employee_Card_Rows = data.map((employee: any) => ({
      name: employee.Name,
      phone: employee.Contact_No,
      department: employee.Department,
      designation: employee.Designation,
      photoUrl: employee.photoUrl || 'https://picsum.photos/200', // Default photo URL if not provided
      cardWidth: '480px' // You can make this dynamic if needed
    }));
    this.appservice.isload = false;
  });


}}
