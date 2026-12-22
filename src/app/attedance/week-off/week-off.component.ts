import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AppService } from 'src/app/app.service';

@Component({
  selector: 'app-week-off',
  templateUrl: './week-off.component.html',
  styleUrls: ['./week-off.component.scss']
})
export class WeekOffComponent {
  Type: any = "0";
  Typelist: any = [];
  T_Date;
  public Reminder_Req: boolean = false;
  public Reminder_Req_disable: boolean = false;

  constructor(private toastr: ToastrService, public appservice: AppService, private http: HttpClient) {
    this.T_Date = new Date(appservice.T_Date);
    this.Typelist = this.appservice.get_ref('Emp_Type')
    this.Type = 'Staff';
    this.get_Week_Off_Details();

    if (appservice.Edit_Enable != 'No') {

      this.Reminder_Req_disable = false;
      this.Reminder_Req = false;
      this.appservice.Textdisable = true;


    } else {
      this.Reminder_Req_disable = true;
      this.appservice.Textdisable = true;
    }
  }

  public lockedCustomers = ['Code', 'Name'];
  public Week_Off_GF = ['Code', 'Name', 'Designation'];

  Week_Off_Rows = [];
  get_Week_Off_Details() {
    this.appservice.isload = true;
    this.Week_Off_Rows = [];
    var Month = this.appservice.get_dt(this.T_Date)

    this.appservice.get("Api/Payroll/get_Week_Off_Details?Month=" + Month + "&From=" + this.appservice.S_From + "&branch=" + this.appservice.filter_branch + "&Type=" + this.Type).subscribe((res: any) => {
      this.Week_Off_Rows = JSON.parse(res).record;

      this.appservice.isload = false;
    });
  }


  Update_Week_Off(EMPID, Code, Date, Status) {
    var Month = this.appservice.get_Month(this.T_Date)
    this.appservice.get("Api/Payroll/Update_Data_Week_Off?EMPID=" + EMPID + "&Code=" + Code + "&Date=" + Month + Date + "&Status=" + Status + "&username=" + this.appservice.CREATED_BY).subscribe((res: any) => {
    });
  }
  export_excel() {
    var Month = this.appservice.get_dt(this.T_Date)

    window.open(this.appservice.Server_URL + "report/get_Week_Off_Excel?Month=" + Month + "&From=" + this.appservice.S_From + "&Company=" + this.appservice.Company, "_blank");
  }
}