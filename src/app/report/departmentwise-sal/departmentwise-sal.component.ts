import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-departmentwise-sal',
  templateUrl: './departmentwise-sal.component.html',
  styleUrls: ['./departmentwise-sal.component.scss']
})
export class DepartmentwiseSalComponent implements OnInit {

  FromMonth
  constructor( public appservice: AppService,private datePipe: DatePipe) {
      
    }
    MonthlyEmployeeSalary_Rows = [];
    Department_Salary_Rows = [];
    get_MonthlyEmployeeSalary() {
      this.appservice.isload = true;
      this.appservice.get("Api/Reports/get_MonthlyEmployeeSalary?Date=" + this.FromMonth+"&branch=" + this.appservice.filter_branch + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift).subscribe((res: any) => {
        this.MonthlyEmployeeSalary_Rows = JSON.parse(res).record;
        this.appservice.isload = false;

        var Ledger_Name = [...new Set(this.MonthlyEmployeeSalary_Rows.map(item => item.Emp_Department))];
        this.Department_Salary_Rows = [];
        for (let data of Ledger_Name) {
          var Amount_ = (this.MonthlyEmployeeSalary_Rows.filter(e => e.Emp_Department == data).reduce((sum, current) => sum + parseFloat(current.Take_Home), 0)).toFixed(2);
    
          var rs = this.MonthlyEmployeeSalary_Rows.filter(e => e.Emp_Department == data);
          var count = [...new Set((this.MonthlyEmployeeSalary_Rows.filter(e => e.Emp_Department == data)).map(item => item.Emp_Code))].length;
          this.Department_Salary_Rows.push({ Month:rs[0].Month,Department: data, Salary: Amount_,Count: count });
        }
      });
    }
  

    MonthlyEmployeeSalary_Export = [
    { Field: 'Month', Name: 'Month', Align: "" ,Type:"text"},
    { Field: 'Department', Name: 'Department', Align: ""  ,Type:"text"},
    { Field: 'Salary', Name: 'Salary', Align: "" ,Type:"text" },
    { Field: 'Count', Name: 'No Of Employees', Align: "" ,Type:"text" },

    ];

    export_excel(data) {
    this.appservice.Excel_Data.Header=this.MonthlyEmployeeSalary_Export;
    this.appservice.Excel_Data.items=this.appservice.filteredValue(data);
    this.appservice.Excel_Data.Report_Name="Department Wise Salary";
    this.appservice.Excel_Data.FileName="Department_Wise_Salary";
    this.appservice.export_excel();
    }
    public Daily_Attedance_Details_GF = ['Code', 'Name', 'Department', 'Intime', 'Shift', 'Status', 'lateMinCome', 'EarlyMinCome', 'LateGo', 'EarliarGo', 'WorkMin'];
    ngOnInit(): void {
      const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
      this.FromMonth = currentMonth;
      this.get_MonthlyEmployeeSalary();
    }

}
