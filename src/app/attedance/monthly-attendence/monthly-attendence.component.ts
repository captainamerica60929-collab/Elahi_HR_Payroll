import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AppService } from 'src/app/app.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-monthly-attendence',
  templateUrl: './monthly-attendence.component.html',
  styleUrls: ['./monthly-attendence.component.scss']
})
export class MonthlyAttendenceComponent  {

  T_Date;
  public Reminder_Req: boolean = false;
  public Reminder_Req_disable: boolean = false;

  constructor(private toastr: ToastrService,public router: Router, public appservice: AppService, private http: HttpClient) {
    this.initDateRange();
    this.get_Monthly_Attendance_Details();

    if(appservice.Edit_Enable!='No')
    {

      this.Reminder_Req_disable=false;
      this.Reminder_Req=false;
      this.appservice.Textdisable=true;
  

    }else
    {
      this.Reminder_Req_disable=true;
      this.appservice.Textdisable=true;
    }
  }

  initDateRange() {
    const to = this.appservice.T_Date ? new Date(this.appservice.T_Date) : new Date();
    const from = new Date(to.getFullYear(), to.getMonth() - 1, to.getDate());
    if (from.getMonth() === to.getMonth()) {
      from.setDate(0);
    }
    const format = (d: Date) => {
      const year = d.getFullYear();
      const month = (d.getMonth() + 1).toString().padStart(2, '0');
      const day = d.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.appservice.S_To = format(to);
    this.appservice.S_From = format(from);
  }

  public lockedCustomers = ['Code', 'Name'];
  public Monthly_Attendence_GF = ['Code', 'Name', 'Designation'];

  public attendanceColumns: any[] = [];

  generateAttendanceColumns() {
    this.attendanceColumns = [];
    if (!this.appservice.S_From || !this.appservice.S_To) {
      return;
    }
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const startParts = this.appservice.S_From.split('-').map(Number);
    const endParts = this.appservice.S_To.split('-').map(Number);
    let curr = new Date(startParts[0], startParts[1] - 1, startParts[2]);
    const end = new Date(endParts[0], endParts[1] - 1, endParts[2]);

    while (curr <= end) {
      const year = curr.getFullYear();
      const monthIndex = curr.getMonth();
      const monthNum = (monthIndex + 1).toString().padStart(2, '0');
      const dayNum = curr.getDate().toString().padStart(2, '0');
      const actualDate = `${year}-${monthNum}-${dayNum}`;
      const monthName = monthNames[monthIndex];

      this.attendanceColumns.push({
        field: dayNum,
        date: actualDate,
        day: dayNum,
        month: monthName,
        header: `${dayNum}-${monthName}`
      });

      curr.setDate(curr.getDate() + 1);
    }
  }

  Monthly_Attendance_Rows = [];
  get_Monthly_Attendance_Details() {
    if (!this.appservice.S_From || !this.appservice.S_To) {
      this.toastr.warning('Please select both From Date and To Date', 'Warning');
      return;
    }
    if (this.appservice.S_From > this.appservice.S_To) {
      this.toastr.error('From Date cannot be greater than To Date', 'Validation Error');
      return;
    }

    this.generateAttendanceColumns();
    this.appservice.isload = true;
    this.Monthly_Attendance_Rows=[];
    var Month = this.appservice.get_dt(this.appservice.S_From);

    this.appservice.get("Api/Payroll/get_Monthly_Attendance_Details?Month=" + Month + "&From=" + this.appservice.S_From + "&To=" + this.appservice.S_To + "&branch=" + this.appservice.filter_branch + "&isweek=" + this.appservice.isweekend + "&Type=" + (this.appservice.S_Type || '0')).subscribe((res: any) => {
      this.Monthly_Attendance_Rows = JSON.parse(res).record;
      this.appservice.isload = false;
    });
  }
  
onEdit(data)
{
  // Correct route to the attedance module path (not `attendance`)
  this.router.navigate(['emp-leave-entry'], { queryParams: { Code: data } });
  if(this.appservice.Edit_Enable!='No')
  {
    this.Reminder_Req_disable=false;
    this.Reminder_Req=false;
    this.appservice.Textdisable=false;

  }else
  {
    this.Reminder_Req_disable=true;
    this.appservice.Textdisable=true;
  }
}
  Update_Attendance(Code, Date, Status) {
    let actualDate = Date;
    if (actualDate && actualDate.length <= 2) {
      var Month = this.appservice.get_Month(this.appservice.S_From || this.T_Date);
      actualDate = Month + actualDate;
    }
    this.appservice.get("Api/Payroll/Update_Data_Attendance?Code=" + Code + "&Date=" + actualDate + "&Status=" + Status).subscribe((res: any) => {
    });
  }
  export_excel() {
    if (this.appservice.S_From > this.appservice.S_To) {
      this.toastr.error('From Date cannot be greater than To Date', 'Validation Error');
      return;
    }
    var Month = this.appservice.get_dt(this.appservice.S_From || this.T_Date);

    window.open(this.appservice.Server_URL + "report/get_Monthly_Attedance_Excel?Month=" + Month + "&From=" + this.appservice.S_From + "&To=" + this.appservice.S_To + "&branch=" + this.appservice.filter_branch + "&Company=" + this.appservice.Company + "&Type=" + (this.appservice.S_Type || '0'), "_blank");
  }
}
