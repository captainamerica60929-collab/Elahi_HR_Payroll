import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AppService } from 'src/app/app.service';

@Component({
  selector: 'app-salary-deduction',
  templateUrl: './salary-deduction.component.html',
  styleUrls: ['./salary-deduction.component.scss']
})
export class SalaryDeductionComponent {
  public Reminder_Req: boolean = false;
  public Reminder_Req_disable: boolean = false;
  Type: string = "0";
  Typelist: any = [];
  constructor(private toastr: ToastrService, public appservice: AppService, private http: HttpClient) {

    this.Typelist = appservice.get_ref('Emp_Type');
    this.Type = "Staff";
    this.get_Salary_Deduction_Details();
    if (appservice.Edit_Enable != 'No') {

      this.Reminder_Req_disable = false;
      this.Reminder_Req = false;
      this.appservice.Textdisable = true;


    } else {
      this.Reminder_Req_disable = true;
      this.appservice.Textdisable = true;
    }
  }

  public Salary_Deduction_GF = ['Code', 'Name', 'Department', 'D_Income_Tax', 'D_Pro_Tax', 'D_ESI', 'D_PF', 'Total_Deduction'];

  public Salary_Deduction_Rows = [];

  calculateTotalDeduction(rowData: any) {
    const proTax = parseFloat(rowData.D_Pro_Tax) || 0;
    const incomeTax = parseFloat(rowData.D_Income_Tax) || 0;
    const tds = parseFloat(rowData.D_TDS) || 0;
    const welfare = parseFloat(rowData.D_Welfare) || 0;
    const advance = parseFloat(rowData.D_Advance) || 0;
    const loan = parseFloat(rowData.D_Loan) || 0;
    const others = parseFloat(rowData.D_Others) || 0;
    const fDeduct = parseFloat(rowData.F_Deduct) || 0;
    const lop = parseFloat(rowData.D_Late_Min) || 0;
    const esi = parseFloat(rowData.D_ESI) || 0;
    const pf = parseFloat(rowData.D_PF) || 0;

    const total = proTax + incomeTax + tds + welfare + advance + loan + others + fDeduct + lop + esi + pf;
    rowData.Total_Deduction = total.toFixed(2);
  }

  get_Salary_Deduction_Details() {
    this.appservice.isload = true;
    this.Salary_Deduction_Rows = [];
    this.appservice.get("Api/Payroll/get_Additional_Salary_Details?Month=" + this.appservice.T_Date + "&branch=" + this.appservice.filter_branch + "&Type=" + this.Type).subscribe(
      (res: any) => {
        this.Salary_Deduction_Rows = JSON.parse(res).record;
        if (this.Salary_Deduction_Rows && this.Salary_Deduction_Rows.length > 0) {
          this.Salary_Deduction_Rows.forEach((row: any) => {
            this.calculateTotalDeduction(row);
          });
        }
        this.appservice.isload = false;
      },
      () => {
        this.appservice.isload = false;
      }
    );
  }
  Update_Addon(Code, ID, Feild, Data) {
    var Month = this.appservice.get_dt(this.appservice.T_Date);
    const val = (Data !== undefined && Data !== null && Data !== '') ? Data : 0;
    this.appservice.get("Api/Payroll/Update_Addon?Code=" + Code + "&ID=" + ID + "&Month=" + Month + "&Field=" + Feild + "&Data=" + val + "&Created_by=" + this.appservice.CREATED_BY).subscribe((res: any) => {
      const resStr = typeof res === 'string' ? res : JSON.stringify(res);
      if (resStr === 'Insert' || resStr.includes('Insert') || res === 'Insert') {
        this.get_Salary_Deduction_Details();
      }
    });
  }
}