import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-monthly-salary-details',
  templateUrl: './monthly-salary-details.component.html',
  styleUrls: ['./monthly-salary-details.component.scss']
})
export class MonthlySalaryDetailsComponent implements OnInit {

  FromMonth
  constructor( public appservice: AppService,private datePipe: DatePipe) {
      
    }
    MonthlyEmployeeSalary_Rows = [];
    get_MonthlyEmployeeSalary() {
      this.appservice.isload = true;
      this.appservice.get("Api/Reports/get_MonthlyEmployeeSalary?Date=" + this.FromMonth +"&branch=" + this.appservice.filter_branch +  "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift).subscribe((res: any) => {
        this.MonthlyEmployeeSalary_Rows = JSON.parse(res).record;
        this.appservice.isload = false;
      });
    }

    MonthlyEmployeeSalary_Export = [
    { Field: 'Emp_Code', Name: 'Code', Align: "" ,Type:"text"},
    { Field: 'Emp_Name', Name: 'Name          ', Align: ""  ,Type:"text"},
    { Field: 'Emp_Department', Name: 'Department', Align: "" ,Type:"text" },
    { Field: 'Account_Number', Name: 'Account Number', Align: "" ,Type:"text" },
    { Field: 'Paying_Mode', Name: 'Paying Mode', Align: "" ,Type:"text" },
    { Field: 'Total_Salary', Name: 'Total Salary', Align: "" ,Type:"text" },
    { Field: 'Total_Salar_Earned', Name: 'Total Salary Earned', Align: "" ,Type:"text" },
    { Field: 'Total_Deduct', Name: 'Total Deduction', Align: "" ,Type:"text" },
    { Field: 'D_LOP_Amount', Name: 'LOP Amount', Align: "" ,Type:"text" },
    { Field: 'Take_Home', Name: 'Take Home', Align: "" ,Type:"text" },

  ];
    export_excel(data) {
      
    this.appservice.Excel_Data.Header=this.MonthlyEmployeeSalary_Export;
    this.appservice.Excel_Data.items=this.appservice.filteredValue(data);
    this.appservice.Excel_Data.Report_Name="Monthly Employee Salary";
    this.appservice.Excel_Data.FileName="Monthly_Employee_Salary";
    this.appservice.export_excel();
    }
    public Daily_Attedance_Details_GF = ['Code', 'Name', 'Outtime', 'Intime', 'Shift', 'Status', 'lateMinCome', 'EarlyMinCome', 'LateGo', 'EarliarGo', 'WorkMin'];
    ngOnInit(): void {
      const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
      this.FromMonth = currentMonth;
      this.get_MonthlyEmployeeSalary();
    }

}
