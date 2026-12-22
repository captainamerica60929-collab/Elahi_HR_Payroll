import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-datewise-attendance',
  templateUrl: './datewise-attendance.component.html',
  styleUrls: ['./datewise-attendance.component.scss']
})
export class DatewiseAttendanceComponent implements OnInit {

  constructor(public appservice: AppService, private toastr: ToastrService) {
    this.initDateRange();
    this.get_Monthly_Attendance_Details();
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
  Monthly_Attendance_Rows = [];
  public attendanceColumns: any[] = [];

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
    var Month = this.appservice.get_dt(this.appservice.S_From);
    this.appservice.get("Api/Payroll/get_Monthly_Attendance_Details?Month=" + Month + "&From=" + this.appservice.S_From + "&To=" + this.appservice.S_To + "&branch=" + this.appservice.filter_branch + "&isweek=" + this.appservice.isweekend + "&Type=" + (this.appservice.S_Type || '0') + "&Department=" + (this.appservice.S_Department || 'All') + "&Shift=" + (this.appservice.Shift || 'All')).subscribe((res: any) => {
      this.Monthly_Attendance_Rows = JSON.parse(res).record;
      this.appservice.isload = false;
    });
  }

  public Monthly_Attendance_Rows_Export = [];

  export_excel() {
    if (this.appservice.S_From > this.appservice.S_To) {
      this.toastr.error('From Date cannot be greater than To Date', 'Validation Error');
      return;
    }
    window.open(this.appservice.Server_URL + "report/get_Monthly_Attedance_Excel?Month=" + this.appservice.S_From + "&From=" + this.appservice.S_From + "&To=" + this.appservice.S_To + "&branch=" + this.appservice.filter_branch + "&Company=" + this.appservice.Company + "&Type=" + (this.appservice.S_Type || '0') + "&Department=" + (this.appservice.S_Department || 'All') + "&Shift=" + (this.appservice.Shift || 'All'), "_blank");
  }
  public Monthly_Attendence_GF = ['Code', 'Name', 'Designation'];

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

    const fixedColumns = [
      { Field: 'Code', Name: 'Code', Align: "", Type: "text" },
      { Field: 'Name', Name: 'Name', Align: "", Type: "text" },
      { Field: 'Designation', Name: 'Designation', Align: "", Type: "text" },
      { Field: "T", Name: "Total", Align: "", Type: "text" },
      { Field: 'P', Name: 'Present', Align: "", Type: "text" },
      { Field: 'A', Name: 'Absent', Align: "", Type: "text" },
      { Field: 'L', Name: 'Leave', Align: "", Type: "text" },
      { Field: 'CL', Name: 'CL', Align: "", Type: "text" },
      { Field: 'EL', Name: 'EL', Align: "", Type: "text" },
      { Field: 'C Off', Name: 'C Off', Align: "", Type: "text" },
      { Field: 'OD', Name: 'OD', Align: "", Type: "text" },
      { Field: 'W Off', Name: 'W Off', Align: "", Type: "text" },
      { Field: 'PH', Name: 'PH', Align: "", Type: "text" },
      { Field: 'LOP', Name: 'LOP', Align: "", Type: "text" },
    ];
    const dayColumns = [];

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

      dayColumns.push({ Field: dayNum, Name: `${dayNum}-${monthName}`, Align: "", Type: "text" });

      curr.setDate(curr.getDate() + 1);
    }

    this.Monthly_Attendance_Rows_Export = [...fixedColumns, ...dayColumns];
  }

  ngOnInit(): void {
  }

}
