import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AppService } from 'src/app/app.service';

@Component({
  selector: 'app-additional-salary',
  templateUrl: './additional-salary.component.html',
  styleUrls: ['./additional-salary.component.scss']
})
export class AdditionalSalaryComponent {
  add: any = {};
  Type: string = "0";
  Typelist: any = [];
  public Reminder_Req: boolean = false;
  public Reminder_Req_disable: boolean = false;
  constructor(private toastr: ToastrService, public appservice: AppService, private http: HttpClient) {
    this.T_Date = new Date(appservice.T_Date);
    this.Typelist = appservice.get_ref('Emp_Type');
    this.Type = "Staff";
    this.get_Additional_Salary_Details();
    if (appservice.Edit_Enable != 'No') {

      this.Reminder_Req_disable = false;
      this.Reminder_Req = false;
      this.appservice.Textdisable = true;


    } else {
      this.Reminder_Req_disable = true;
      this.appservice.Textdisable = true;
    }
  }
  public Additional_Salary_GF = ['Code', 'Name', 'Department', 'A_Incentive', 'A_Mobile_Allow', 'A_OP_Amount', 'Total_Addition'];
  T_Date;
  public Additional_Salary_Rows = [];
  calculateTotalAddition(rowData: any) {
    const incentive = parseFloat(rowData.A_Incentive) || 0;
    const attBonus = parseFloat(rowData.A_Att_Bonus) || 0;
    const ot = parseFloat(rowData.A_OT_Amount) || 0;
    const others = parseFloat(rowData.A_Others) || 0;
    const op = parseFloat(rowData.A_OP_Amount) || 0;
    rowData.Total_Addition = (incentive + attBonus + ot + others + op).toFixed(2);
  }
  get_Additional_Salary_Details() {
    this.appservice.isload = true;
    this.Additional_Salary_Rows = [];
    var Month = this.appservice.get_dt(this.appservice.T_Date)

    this.appservice.get("Api/Payroll/get_Additional_Salary_Details?Month=" + Month + "&branch=" + this.appservice.filter_branch + "&Type=" + this.Type).subscribe(
      (res: any) => {
        this.Additional_Salary_Rows = JSON.parse(res).record;
        if (this.Additional_Salary_Rows && this.Additional_Salary_Rows.length > 0) {
          this.Additional_Salary_Rows.forEach((row: any) => {
            this.calculateTotalAddition(row);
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
    var Month = this.appservice.get_dt(this.appservice.T_Date)
    const val = (Data !== undefined && Data !== null && Data !== '') ? Data : 0;
    this.appservice.get("Api/Payroll/Update_Addon?Code=" + Code + "&ID=" + ID + "&Month=" + Month + "&Field=" + Feild + "&Data=" + val + "&Created_by=" + this.appservice.CREATED_BY).subscribe((res: any) => {
      const resStr = typeof res === 'string' ? res : JSON.stringify(res);
      if (resStr === 'Insert' || resStr.includes('Insert') || res === 'Insert') {
        this.get_Additional_Salary_Details();
      }
    });
  }

}
