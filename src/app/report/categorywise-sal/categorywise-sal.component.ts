import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { DatePipe } from '@angular/common';


@Component({
  selector: 'app-categorywise-sal',
  templateUrl: './categorywise-sal.component.html',
  styleUrls: ['./categorywise-sal.component.scss']
})
export class CategorywiseSalComponent implements OnInit {

  FromMonth
  constructor( public appservice: AppService,private datePipe: DatePipe) {
      
    }
    MonthlyEmployeeSalary_Rows = [];
    Category_Salary_Rows = [];
    get_MonthlyEmployeeSalary() {
      this.appservice.isload = true;
      this.appservice.get("Api/Reports/get_MonthlyEmployeeSalary?Date=" + this.FromMonth+"&branch=" + this.appservice.filter_branch + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift).subscribe((res: any) => {
        this.MonthlyEmployeeSalary_Rows = JSON.parse(res).record;
        this.appservice.isload = false;
        var Ledger_Name = [...new Set(this.MonthlyEmployeeSalary_Rows.map(item => item.Category))];
        this.Category_Salary_Rows = [];
        for (let data of Ledger_Name) {
          var Amount_ = (this.MonthlyEmployeeSalary_Rows.filter(e => e.Category == data).reduce((sum, current) => sum + parseFloat(current.Take_Home), 0)).toFixed(2);
    
          var rs = this.MonthlyEmployeeSalary_Rows.filter(e => e.Category == data);
          var count = [...new Set((this.MonthlyEmployeeSalary_Rows.filter(e => e.Category == data)).map(item => item.Emp_Code))].length;
          this.Category_Salary_Rows.push({ Month:rs[0].Month,Category: data, Salary: Amount_,Count: count });
        }
      });
    }
  
    MonthlyEmployeeSalary_Export = [
    { Field: 'Month', Name: 'Month', Align: "" ,Type:"text"},
    { Field: 'Category', Name: 'Category', Align: ""  ,Type:"text"},
    { Field: 'Salary', Name: 'Salary', Align: "" ,Type:"text" },
    { Field: 'Count', Name: 'No Of Employees', Align: "" ,Type:"text" },

    ];

    export_excel(data) {
    this.appservice.Excel_Data.Header=this.MonthlyEmployeeSalary_Export;
    this.appservice.Excel_Data.items=this.appservice.filteredValue(data);
    this.appservice.Excel_Data.Report_Name="Category Wise Salary";
    this.appservice.Excel_Data.FileName="Category_Wise_Salary";
    this.appservice.export_excel();
    }
    public Daily_Attedance_Details_GF = ['Code', 'Name', 'Outtime', 'Intime', 'Shift', 'Status', 'lateMinCome', 'EarlyMinCome', 'LateGo', 'EarliarGo', 'WorkMin'];
    ngOnInit(): void {
      const currentMonth = this.datePipe.transform(new Date(), 'yyyy-MM');
      this.FromMonth = currentMonth;
      this.get_MonthlyEmployeeSalary();
    }

}
