import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AppService } from 'src/app/app.service';
import * as XLSX from 'xlsx';
import FileSaver from 'file-saver';

@Component({
  selector: 'app-employee-yearly-report',
  templateUrl: './employee-yearly-report.component.html',
  styleUrls: ['./employee-yearly-report.component.scss']
})
export class EmployeeYearlyReportComponent implements OnInit {
  private allEmployees: any[] = [];
  public Employee_Details_Row: any[] = [];
  public selectedBranch: string = '0';
  public selectedEmpType: string = '';
  public empTypeOptions = [
    { label: 'All Types', value: '' },
    { label: 'Staff', value: 'Staff' },
    { label: 'Contract Labour', value: 'Contract Labour' }
  ];
  public selectedEmployee: any = null;
  public selectedYear: number = new Date().getFullYear();
  public yearOptions: { label: string; value: number }[] = [];

  public headerInfo: any = null;
  public monthRows: any[] = [];
  public balanceInfo: any = null;
  public totals: any = {};

  public selectedMonthNo: number | null = null;
  public selectedMonthName: string = '';
  public dailyRows: any[] = [];
  public loadingDaily: boolean = false;
  public exportingDaily: boolean = false;
  public hasSearched: boolean = false;
  public validationError: string = '';

  private currentYear: number = new Date().getFullYear();

  constructor(public appservice: AppService, private toastr: ToastrService) {}

  ngOnInit(): void {
    this.buildYearOptions(this.currentYear - 10);
    if (!this.appservice.branch_Rows || this.appservice.branch_Rows.length === 0) {
      this.appservice.get_branch_Master();
    }
    this.loadEmployees();
  }

  private loadEmployees(): void {
    this.appservice.get('Api/Master/get_Employee_Details1?branch=0').subscribe(
      (res: any) => {
        try {
          const records = JSON.parse(res).record || [];
          this.allEmployees = records;
          this.applyEmployeeFilters();
        } catch {
          this.allEmployees = [];
          this.Employee_Details_Row = [];
        }
      },
      () => {
        this.allEmployees = [];
        this.Employee_Details_Row = [];
      }
    );
  }

  public applyEmployeeFilters(): void {
    const branchFilter = this.selectedBranch && this.selectedBranch !== '0' ? String(this.selectedBranch) : '';
    const typeFilter = (this.selectedEmpType || '').toLowerCase();

    const filtered = this.allEmployees.filter((r: any) => {
      if (branchFilter && String(r.emp_branch) !== branchFilter) {
        return false;
      }
      if (typeFilter) {
        const empType = (r.emp_type || r.emp_Type || '').trim().toLowerCase();
        const mc = (r.emp_mc_code || '').trim();
        const isCL = empType === 'cl' || empType === 'contract labour' || /^\d{6}$/.test(mc);
        if (typeFilter === 'contract labour' && !isCL) return false;
        if (typeFilter === 'staff' && isCL) return false;
      }
      return true;
    });

    this.Employee_Details_Row = filtered.map((r: any) => ({
      label: `${r.emp_code} - ${r.emp_name}`,
      value: r.emp_id,
      doj: r.emp_doj
    }));

    if (this.selectedEmployee && !this.Employee_Details_Row.some(e => e.value === this.selectedEmployee)) {
      this.selectedEmployee = null;
    }
  }

  public onEmployeeChange(): void {
    const emp = this.Employee_Details_Row.find(e => e.value === this.selectedEmployee);
    let minYear = this.currentYear - 10;
    if (emp && emp.doj) {
      const d = new Date(emp.doj);
      if (!isNaN(d.getTime()) && d.getFullYear() > 1950 && d.getFullYear() <= this.currentYear) {
        minYear = d.getFullYear();
      }
    }
    this.buildYearOptions(minYear);
    if (this.selectedYear < minYear || this.selectedYear > this.currentYear) {
      this.selectedYear = this.currentYear;
    }
  }

  private buildYearOptions(minYear: number): void {
    const opts: { label: string; value: number }[] = [];
    for (let y = this.currentYear; y >= minYear; y--) {
      opts.push({ label: y.toString(), value: y });
    }
    this.yearOptions = opts;
  }

  public searchReport(): void {
    this.validationError = '';
    if (!this.selectedEmployee) {
      this.validationError = 'Please select an employee.';
      this.toastr.error(this.validationError, 'Validation Error');
      return;
    }
    if (!this.selectedYear || this.selectedYear < 1950 || this.selectedYear > 2100) {
      this.validationError = 'Please select a valid year.';
      this.toastr.error(this.validationError, 'Validation Error');
      return;
    }

    this.appservice.isload = true;
    this.hasSearched = true;
    this.headerInfo = null;
    this.monthRows = [];
    this.balanceInfo = null;
    this.selectedMonthNo = null;
    this.dailyRows = [];

    const url = `api/Reports/Get_Employee_Yearly_Report?EmpId=${this.selectedEmployee}&Year=${this.selectedYear}`;
    this.appservice.get(url).subscribe(
      (res: any) => {
        this.appservice.isload = false;
        const data = typeof res === 'string' ? JSON.parse(res) : res;
        this.headerInfo = (data.header && data.header.length > 0) ? data.header[0] : null;
        this.monthRows = data.months || [];
        this.balanceInfo = (data.balance && data.balance.length > 0) ? data.balance[0] : null;
        this.computeTotals();
      },
      (err: any) => {
        this.appservice.isload = false;
        const msg = (err && err.error && err.error.Message) || (err && err.error) || 'Failed to load yearly report';
        this.toastr.error(msg, 'Error');
      }
    );
  }

  private computeTotals(): void {
    const t: any = {
      Working_Days: 0, Present: 0, Absent: 0, CL: 0, EL: 0,
      LOP: 0, OD: 0, COF: 0, Other_Leave: 0, Holidays: 0,
      Week_Offs: 0, Late_Days: 0, Late_Minutes: 0,
      Early_Go_Minutes: 0, Total_Work_Min: 0, OT_Hours: 0
    };
    for (const r of this.monthRows) {
      if (r.IsFuture === 1) continue;
      t.Working_Days += Number(r.Working_Days) || 0;
      t.Present += Number(r.Present) || 0;
      t.Absent += Number(r.Absent) || 0;
      t.CL += Number(r.CL) || 0;
      t.EL += Number(r.EL) || 0;
      t.LOP += Number(r.LOP) || 0;
      t.OD += Number(r.OD) || 0;
      t.COF += Number(r.COF) || 0;
      t.Other_Leave += Number(r.Other_Leave) || 0;
      t.Holidays += Number(r.Holidays) || 0;
      t.Week_Offs += Number(r.Week_Offs) || 0;
      t.Late_Days += Number(r.Late_Days) || 0;
      t.Late_Minutes += Number(r.Late_Minutes) || 0;
      t.Early_Go_Minutes += Number(r.Early_Go_Minutes) || 0;
      t.Total_Work_Min += Number(r.Total_Work_Min) || 0;
      t.OT_Hours += Number(r.OT_Hours) || 0;
    }
    this.totals = t;
  }

  public onMonthClick(row: any): void {
    if (!row || row.IsFuture === 1) return;
    if (this.selectedMonthNo === row.MonthNo) {
      this.selectedMonthNo = null;
      this.dailyRows = [];
      return;
    }
    this.selectedMonthNo = row.MonthNo;
    this.selectedMonthName = row.MonthName;
    this.loadingDaily = true;
    this.dailyRows = [];

    const url = `api/Reports/Get_Employee_Yearly_Daily?EmpId=${this.selectedEmployee}&Year=${this.selectedYear}&Month=${row.MonthNo}`;
    this.appservice.get(url).subscribe(
      (res: any) => {
        this.loadingDaily = false;
        const data = typeof res === 'string' ? JSON.parse(res) : res;
        this.dailyRows = data.daily || [];
      },
      () => {
        this.loadingDaily = false;
        this.toastr.error('Failed to load daily details for ' + row.MonthName, 'Error');
      }
    );
  }

  public formatWorkHours(mins: any): string {
    if (mins === null || mins === undefined) return '';
    const total = parseInt(mins, 10) || 0;
    const h = Math.floor(total / 60);
    const m = total % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  public resetFilters(): void {
    this.selectedBranch = '0';
    this.selectedEmpType = '';
    this.applyEmployeeFilters();
    this.selectedEmployee = null;
    this.selectedYear = this.currentYear;
    this.headerInfo = null;
    this.monthRows = [];
    this.balanceInfo = null;
    this.selectedMonthNo = null;
    this.dailyRows = [];
    this.hasSearched = false;
    this.validationError = '';
  }

  private buildSummarySheet(): XLSX.WorkSheet {
    const h = this.headerInfo;
    const b = this.balanceInfo || {};
    const aoa: any[][] = [
      ['Employee Yearly Attendance Report - ' + this.selectedYear],
      ['Code', h.emp_code, 'Name', h.emp_name, 'Department', h.emp_department],
      ['Designation', h.emp_designation, 'Branch', h.branch, 'Category / Type', `${h.emp_category || ''} / ${h.emp_type || ''}`],
      ['Joining Date', h.joining_date, 'Status', h.emp_status, 'Week Off', h.week_off],
      [],
      ['Month', 'Working Days', 'Present', 'Absent', 'CL', 'EL', 'LOP', 'OD', 'COF', 'Other Leave', 'Holidays', 'Week-Offs', 'Late Days', 'Late Mins', 'Early-Go Mins', 'Work Hours', 'OT Hours']
    ];

    for (const r of this.monthRows) {
      if (r.IsFuture === 1) {
        aoa.push([r.MonthName, '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
      } else {
        aoa.push([
          r.MonthName, r.Working_Days, Number(r.Present), Number(r.Absent), Number(r.CL), Number(r.EL),
          Number(r.LOP), Number(r.OD), Number(r.COF), Number(r.Other_Leave), r.Holidays, r.Week_Offs,
          r.Late_Days, r.Late_Minutes, r.Early_Go_Minutes, this.formatWorkHours(r.Total_Work_Min), Number(r.OT_Hours)
        ]);
      }
    }

    aoa.push([
      'Total', this.totals.Working_Days, Number(this.totals.Present.toFixed(2)), Number(this.totals.Absent.toFixed(2)),
      Number(this.totals.CL.toFixed(2)), Number(this.totals.EL.toFixed(2)), Number(this.totals.LOP.toFixed(2)),
      Number(this.totals.OD.toFixed(2)), Number(this.totals.COF.toFixed(2)), Number(this.totals.Other_Leave.toFixed(2)),
      this.totals.Holidays, this.totals.Week_Offs, this.totals.Late_Days, this.totals.Late_Minutes,
      this.totals.Early_Go_Minutes, this.formatWorkHours(this.totals.Total_Work_Min), Number(this.totals.OT_Hours.toFixed(2))
    ]);

    aoa.push([]);
    aoa.push(['Leave Balance', 'Allowed', 'Taken', 'Balance']);
    aoa.push(['CL', Number(b.CL_Allowed || 0), Number(b.CL_Taken || 0), Number(b.CL_Balance || 0)]);
    aoa.push(['EL', Number(b.EL_Allowed || 0), Number(b.EL_Taken || 0), Number(b.EL_Balance || 0)]);

    return XLSX.utils.aoa_to_sheet(aoa);
  }

  public exportExcel(): void {
    if (!this.headerInfo) return;
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, this.buildSummarySheet(), 'Yearly Summary');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    FileSaver.saveAs(blob, `EmployeeYearly_${this.headerInfo.emp_code}_${this.selectedYear}.xlsx`);
  }

  public exportWithDailyDetails(): void {
    if (!this.headerInfo) return;
    this.exportingDaily = true;
    const url = `api/Reports/Get_Employee_Yearly_Daily?EmpId=${this.selectedEmployee}&Year=${this.selectedYear}`;
    this.appservice.get(url).subscribe(
      (res: any) => {
        this.exportingDaily = false;
        const data = typeof res === 'string' ? JSON.parse(res) : res;
        const allDaily = data.daily || [];

        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, this.buildSummarySheet(), 'Yearly Summary');

        const dailyAoa: any[][] = [
          ['Date', 'Day', 'Shift', 'In Time', 'Out Time', 'Status', 'Late Mins', 'Early Mins', 'Work Hours', 'OT Hours']
        ];
        for (const d of allDaily) {
          dailyAoa.push([
            d.Formatted_Date, d.Day_Name, d.Shift_Name, d.In_Time, d.Out_Time,
            d.Status, d.Late_Min, d.Early_Min, d.Work_Hours, Number(d.OT_Hours || 0)
          ]);
        }
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(dailyAoa), 'Daily Details');

        const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
        FileSaver.saveAs(blob, `EmployeeYearly_${this.headerInfo.emp_code}_${this.selectedYear}_Daily.xlsx`);
      },
      () => {
        this.exportingDaily = false;
        this.toastr.error('Failed to export daily details', 'Error');
      }
    );
  }

  public printReport(): void {
    window.print();
  }
}
