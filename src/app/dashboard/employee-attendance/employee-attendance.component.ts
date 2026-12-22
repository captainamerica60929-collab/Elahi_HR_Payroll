import { Component, OnInit, ViewChild } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import * as XLSX from 'xlsx';
import FileSaver from 'file-saver';

@Component({
  selector: 'app-employee-attendance',
  templateUrl: './employee-attendance.component.html',
  styleUrls: ['./employee-attendance.component.scss']
})
export class EmployeeAttendanceComponent implements OnInit {

  @ViewChild('dt') dt: any;
  public Attendance_Header: string = "Attendance Details";
  public Emp_Present_Row: any[] = [];
  public btndisable: boolean = false;

  constructor(
    public confirmationService: ConfirmationService,
    public appservice: AppService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.updateHeader();
    this.appservice.Employee_Details_GF = ['Code', 'Name', 'Department', 'Branch', 'Shift_Name', 'Designation'];
    if (this.appservice.branch_Rows.length === 0) {
      this.appservice.get_branch_Master();
    }
    this.get_Emp_Summary(this.appservice.DB_Emp_Attendance);
  }

  updateHeader() {
    const type = this.appservice.DB_Emp_Attendance;
    if (type === "P") {
      this.Attendance_Header = "Present Details";
    } else if (type === "A") {
      this.Attendance_Header = "Absent Details";
    } else if (type === "L") {
      this.Attendance_Header = "Leave Details";
    } else if (type === "OD") {
      this.Attendance_Header = "OD Details";
    } else if (type === "Early_Go") {
      this.Attendance_Header = "Early Going Details";
    } else if (type === "Late_Comers") {
      this.Attendance_Header = "Late Comers Details";
    } else if (type === "WeekOff") {
      this.Attendance_Header = "Week Off Details";
    } else if (type === "Single_Punch") {
      this.Attendance_Header = "Single Punch Details";
    } else if (type === "Overtime") {
      this.Attendance_Header = "Overtime Details";
    } else if (type === "All") {
      this.Attendance_Header = "Total Employee Details";
    } else {
      this.Attendance_Header = "Attendance Details";
    }
  }

  refresh_Data() {
    this.updateHeader();
    this.get_Emp_Summary(this.appservice.DB_Emp_Attendance);
  }

  get_Emp_Summary(data: string) {
    this.Emp_Present_Row = [];
    this.appservice.isload = true;

    const branch = this.appservice.branch_id || "0";
    const category = this.appservice.S_Type || "0";
    const date = this.appservice.T_Date;

    if (data === "Early_Go") {
      this.appservice.get("Api/Payroll/Get_Early_Leavers_summary?Date=" + date + "&Type=" + data + "&branch=" + branch + "&Category=" + category).subscribe(
        (res: any) => {
          this.Emp_Present_Row = JSON.parse(res).record || [];
          this.appservice.isload = false;
        },
        () => { this.appservice.isload = false; }
      );
    } else if (data === "Late_Comers") {
      this.appservice.get("Api/Payroll/Get_Late_Comers_summary?Date=" + date + "&Type=" + data + "&branch=" + branch + "&Category=" + category).subscribe(
        (res: any) => {
          this.Emp_Present_Row = JSON.parse(res).record || [];
          this.appservice.isload = false;
        },
        () => { this.appservice.isload = false; }
      );
    } else if (data === "WeekOff") {
      this.appservice.get("Api/Payroll/Get_WeekOff_summary?Date=" + date + "&Type=" + data + "&branch=" + branch + "&Category=" + category).subscribe(
        (res: any) => {
          this.Emp_Present_Row = JSON.parse(res).record || [];
          this.appservice.isload = false;
        },
        () => { this.appservice.isload = false; }
      );
    } else if (data === "Overtime") {
      this.appservice.get("Api/Payroll/Get_Overtime_summary?Date=" + date + "&Type=" + data + "&branch=" + branch + "&Category=" + category).subscribe(
        (res: any) => {
          this.Emp_Present_Row = JSON.parse(res).record || [];
          this.appservice.isload = false;
        },
        () => { this.appservice.isload = false; }
      );
    } else {
      this.appservice.get("Api/Payroll/get_DB_Attendance_Summary?Date=" + date + "&Type=" + data + "&branch=" + branch + "&Category=" + category).subscribe(
        (res: any) => {
          this.Emp_Present_Row = JSON.parse(res).record || [];
          this.appservice.isload = false;
        },
        () => { this.appservice.isload = false; }
      );
    }
  }

  Veiw_Emp_Profile(data: any) {
    this.appservice.S_Employee_Code = data.Code;
    return this.router.navigate(['dashboard/employee-profile']);
  }

  export_excel() {
    const rows: any[] = (this.dt && this.dt.filteredValue) ? this.dt.filteredValue : (this.Emp_Present_Row || []);
    if (!rows || rows.length === 0) {
      return;
    }

    const type = this.appservice.DB_Emp_Attendance;
    let headers: string[] = [];
    let body: any[][] = [];

    if (type === 'Late_Comers') {
      headers = ['S.No', 'Employee ID', 'Employee Name', 'Department', 'Branch', 'Shift Name', 'Shift In Time', 'Actual Punch In', 'Late Minutes', 'Attendance Date'];
      body = rows.map((r, i) => [
        i + 1, r.Code, r.Name, r.Department, r.Branch, r.Shift_Name, r.Shift_In_Time, r.Actual_Punch_In, `${r.Late_Minutes || 0} mins`, r.Attendance_Date
      ]);
    } else if (type === 'Early_Go') {
      headers = ['S.No', 'Employee ID', 'Employee Name', 'Department', 'Branch', 'Shift Name', 'Shift In Time', 'Shift Out Time', 'Shift Hours', 'Actual Punch In', 'Actual Punch Out', 'Early Going', 'Attendance Date'];
      body = rows.map((r, i) => [
        i + 1, r.Code, r.Name, r.Department, r.Branch, r.Shift_Name, r.Shift_In_Time, r.Shift_Out_Time,
        r.Shift_Hours || this.getShiftDuration(r.Shift_In_Time, r.Shift_Out_Time),
        r.Actual_Punch_In, r.Actual_Punch_Out, this.formatHoursMins(r.Early_Minutes), r.Attendance_Date
      ]);
    } else if (type === 'Overtime') {
      headers = ['S.No', 'Employee ID', 'Employee Name', 'Department', 'Branch', 'Shift Name', 'Shift In Time', 'Shift Out Time', 'Shift Hours', 'Actual Punch In', 'Actual Punch Out', 'Overtime Hours', 'Attendance Date'];
      body = rows.map((r, i) => [
        i + 1, r.Code, r.Name, r.Department, r.Branch, r.Shift_Name, r.Shift_In_Time, r.Shift_Out_Time,
        r.Shift_Hours || this.getShiftDuration(r.Shift_In_Time, r.Shift_Out_Time),
        r.Actual_Punch_In, r.Actual_Punch_Out, `${r.OT_Hours || '00:00'} (${this.formatHoursMins(r.OT_Minutes)})`, r.Attendance_Date
      ]);
    } else {
      headers = ['S.No', 'Employee ID', 'Employee Name', 'Department', 'Branch', 'Designation', 'Shift', 'In Time', 'Out Time', 'Status', 'Contact'];
      body = rows.map((r, i) => [
        i + 1, r.Code, r.Name, r.Department, r.Branch, r.Designation, r.Shift_Name, r.Intime, r.Outtime, r.Status, r.Contact_No
      ]);
    }

    const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet([headers, ...body]);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Details');

    const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob: Blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
    });
    const safeTitle = (this.Attendance_Header || 'Attendance_Details').replace(/\s+/g, '_');
    const dateStr = this.appservice.T_Date || '';
    FileSaver.saveAs(blob, `${safeTitle}${dateStr ? '_' + dateStr : ''}.xlsx`);
  }

  formatHoursMins(mins: any): string {
    const totalMins = parseInt(mins, 10);
    if (isNaN(totalMins) || totalMins <= 0) return '0 hrs 0 mins';
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    if (h > 0) {
      return `${h} hrs ${m} mins`;
    }
    return `${m} mins`;
  }

  getShiftDuration(inTime: string, outTime: string): string {
    if (!inTime || !outTime || inTime === '-' || outTime === '-') return '-';
    const inParts = inTime.split(':');
    const outParts = outTime.split(':');
    if (inParts.length < 2 || outParts.length < 2) return '-';
    const inMins = parseInt(inParts[0], 10) * 60 + parseInt(inParts[1], 10);
    const outMins = parseInt(outParts[0], 10) * 60 + parseInt(outParts[1], 10);
    let diff = outMins - inMins;
    if (diff <= 0) diff += 1440; // overnight
    const h = Math.floor(diff / 60);
    const m = diff % 60;
    const hStr = h < 10 ? '0' + h : h.toString();
    const mStr = m < 10 ? '0' + m : m.toString();
    return `${hStr}:${mStr}`;
  }

  ngOnInit(): void {}
}
  
