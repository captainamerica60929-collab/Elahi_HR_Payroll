import { Component, OnInit, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { AppService } from 'src/app/app.service';
import * as XLSX from 'xlsx';
import FileSaver from 'file-saver';

@Component({
  selector: 'app-leave-summary-report',
  templateUrl: './leave-summary-report.component.html',
  styleUrls: ['./leave-summary-report.component.scss']
})
export class LeaveSummaryReportComponent implements OnInit {

  // Filters
  public From_Date: string = '';
  public To_Date: string = '';
  public selectedBranch: string = '0';
  public selectedDepartment: string = '';
  public selectedEmployee: string = ''; // stores emp_id
  public selectedCategory: string = '';
  public selectedEmpType: string = 'Staff';
  public selectedLeaveType: string = '';
  public selectedEmpStatus: string = 'Active';
  public includeZero: boolean = false;

  // Options
  public Employee_Details_Row: any[] = [];
  public categoryOptions = [
    { label: 'All Categories', value: '' },
    { label: 'General', value: 'General' },
    { label: 'Shift', value: 'Shift' }
  ];
  public empTypeOptions = [
    { label: 'All Types', value: '' },
    { label: 'Staff', value: 'Staff' },
    { label: 'Contract Labour', value: 'Contract Labour' }
  ];
  public leaveTypeOptions = [
    { label: 'All Leave Types', value: '' },
    { label: 'CL', value: 'CL' },
    { label: 'EL', value: 'EL' },
    { label: 'LOP', value: 'LOP' },
    { label: 'OD', value: 'OD' },
    { label: 'COF', value: 'COF' },
    { label: 'PL', value: 'PL' }
  ];
  public empStatusOptions = [
    { label: 'Active', value: 'Active' },
    { label: 'InActive', value: 'InActive' },
    { label: 'All', value: 'All' }
  ];

  // Data
  @ViewChild('dt') dt: any;
  public summaryRows: any[] = [];
  public detailRows: any[] = [];
  public expandedRows: { [key: string]: boolean } = {};
  public validationError: string = '';
  public hasSearched: boolean = false;
  public globalFilterFields: string[] = ['emp_code', 'emp_name', 'emp_department', 'emp_designation', 'branch', 'emp_category', 'emp_type'];

  // Totals
  public totalEmployees: number = 0;
  public totalCL: number = 0;
  public totalEL: number = 0;
  public totalLOP: number = 0;
  public totalOD: number = 0;
  public totalCOF: number = 0;
  public totalPL: number = 0;
  public grandTotalLeave: number = 0;

  constructor(
    public appservice: AppService,
    private http: HttpClient,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    this.From_Date = this.formatDate(firstDay);
    this.To_Date = this.formatDate(now);

    this.get_Employee_Details();
    this.searchReport();
  }

  private formatDate(d: Date): string {
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  public get_Employee_Details() {
    this.Employee_Details_Row = [];
    const branchParam = this.selectedBranch || '0';
    this.appservice.get('Api/Master/get_Employee_Details1?branch=' + branchParam).subscribe(
      (res: any) => {
        try {
          const records = JSON.parse(res).record || [];
          this.Employee_Details_Row = [
            { label: 'All Employees', value: '' },
            ...records.map(r => ({
              label: `${r.emp_name} (${r.emp_code})`,
              value: r.emp_id ? r.emp_id.toString() : r.emp_code
            }))
          ];
        } catch {
          this.Employee_Details_Row = [{ label: 'All Employees', value: '' }];
        }
      },
      () => {
        this.Employee_Details_Row = [{ label: 'All Employees', value: '' }];
      }
    );
  }

  public onGlobalFilter(val: string): void {
    if (this.dt) {
      this.dt.filterGlobal(val, 'contains');
    }
  }

  public onBranchChange() {
    this.get_Employee_Details();
  }

  public onDepartmentChange() {
    if (!this.selectedDepartment) {
      this.get_Employee_Details();
      return;
    }
    const branchParam = this.selectedBranch || '0';
    this.appservice.get(
      'Api/Master/Get_Employee_code_on_Department?branch=' +
      branchParam +
      '&Department=' +
      this.selectedDepartment
    ).subscribe((res: any) => {
      try {
        const records = JSON.parse(res).record || [];
        this.Employee_Details_Row = [
          { label: 'All Employees', value: '' },
          ...records.map(r => ({
            label: `${r.emp_name} (${r.emp_code})`,
            value: r.emp_id ? r.emp_id.toString() : r.emp_code
          }))
        ];
      } catch {
        this.Employee_Details_Row = [{ label: 'All Employees', value: '' }];
      }
    });
  }

  public validateInputs(): boolean {
    this.validationError = '';

    if (!this.From_Date || !this.To_Date) {
      this.validationError = 'From Date and To Date are required.';
      this.toastr.error(this.validationError, 'Validation Error');
      return false;
    }

    const from = new Date(this.From_Date);
    const to = new Date(this.To_Date);

    if (isNaN(from.getTime()) || isNaN(to.getTime())) {
      this.validationError = 'Please enter valid dates.';
      this.toastr.error(this.validationError, 'Validation Error');
      return false;
    }

    if (from > to) {
      this.validationError = 'From Date cannot be greater than To Date.';
      this.toastr.error(this.validationError, 'Validation Error');
      return false;
    }

    if (from.getFullYear() !== to.getFullYear()) {
      this.validationError = 'From Date and To Date must be within the same calendar year.';
      this.toastr.error(this.validationError, 'Validation Error');
      return false;
    }

    const diffDays = Math.ceil((to.getTime() - from.getTime()) / (1000 * 3600 * 24));
    if (diffDays > 366) {
      this.validationError = 'Date range cannot exceed 366 days.';
      this.toastr.error(this.validationError, 'Validation Error');
      return false;
    }

    return true;
  }

  public searchReport(): void {
    if (!this.validateInputs()) {
      return;
    }

    this.appservice.isload = true;
    this.hasSearched = true;
    this.summaryRows = [];
    this.detailRows = [];
    this.expandedRows = {};

    const url =
      `api/Reports/Get_Leave_Summary_Report?FromDate=${this.From_Date}&ToDate=${this.To_Date}` +
      `&EmpId=${this.selectedEmployee || ''}` +
      `&Branch=${this.selectedBranch || ''}` +
      `&Department=${this.selectedDepartment || ''}` +
      `&Category=${this.selectedCategory || ''}` +
      `&EmpType=${this.selectedEmpType || ''}` +
      `&LeaveType=${this.selectedLeaveType || ''}` +
      `&EmpStatus=${this.selectedEmpStatus || 'Active'}` +
      `&IncludeZero=${this.includeZero ? '1' : '0'}`;

    this.appservice.get(url).subscribe(
      (res: any) => {
        this.appservice.isload = false;
        try {
          let data = res;
          if (typeof res === 'string') {
            data = JSON.parse(res);
          }
          this.summaryRows = data.summary || [];
          this.detailRows = data.details || [];
          this.calculateTotals();
        } catch (e) {
          console.error('Error parsing response:', e);
          this.toastr.error('Error processing leave summary data', 'Error');
        }
      },
      (err: any) => {
        this.appservice.isload = false;
        const msg = (err && err.error && err.error.Message) || (err && err.error) || 'Failed to fetch leave summary';
        this.toastr.error(msg, 'Server Error');
      }
    );
  }

  public calculateTotals(): void {
    this.totalEmployees = this.summaryRows.length;
    this.totalCL = 0;
    this.totalEL = 0;
    this.totalLOP = 0;
    this.totalOD = 0;
    this.totalCOF = 0;
    this.totalPL = 0;
    this.grandTotalLeave = 0;

    for (const r of this.summaryRows) {
      this.totalCL += Number(r.CL) || 0;
      this.totalEL += Number(r.EL) || 0;
      this.totalLOP += Number(r.LOP) || 0;
      this.totalOD += Number(r.OD) || 0;
      this.totalCOF += Number(r.COF) || 0;
      this.totalPL += Number(r.PL) || 0;
      this.grandTotalLeave += Number(r.Total_Leave) || 0;
    }
  }

  public getEmployeeDetails(empId: number): any[] {
    return this.detailRows.filter(d => d.emp_id === empId);
  }

  public resetFilters(): void {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    this.From_Date = this.formatDate(firstDay);
    this.To_Date = this.formatDate(now);
    this.selectedBranch = '0';
    this.selectedDepartment = '';
    this.selectedEmployee = '';
    this.selectedCategory = '';
    this.selectedEmpType = '';
    this.selectedLeaveType = '';
    this.selectedEmpStatus = 'Active';
    this.includeZero = false;
    this.validationError = '';
    this.get_Employee_Details();
    this.searchReport();
  }

  public exportExcel(): void {
    if (!this.summaryRows || this.summaryRows.length === 0) {
      this.toastr.warning('No data to export', 'Warning');
      return;
    }

    const data: any[] = [];

    // Header info
    data.push(['LEAVE SUMMARY REPORT']);
    data.push([`Period: ${this.From_Date} to ${this.To_Date}`]);
    data.push([`Status: ${this.selectedEmpStatus} | Branch: ${this.selectedBranch === '0' ? 'All' : this.selectedBranch}`]);
    data.push([]);

    // Table Header
    data.push([
      'S.No',
      'Employee Code',
      'Employee Name',
      'Department',
      'Designation',
      'Branch',
      'Category',
      'Type',
      'CL Taken',
      'EL Taken',
      'Total Leave (CL+EL)',
      'LOP',
      'OD',
      'COF',
      'PL',
      'CL Opening',
      'CL Closing',
      'EL Opening',
      'EL Closing'
    ]);

    // Rows
    this.summaryRows.forEach((r, idx) => {
      data.push([
        idx + 1,
        r.emp_code,
        r.emp_name,
        r.emp_department,
        r.emp_designation,
        r.branch,
        r.emp_category,
        r.emp_type,
        Number(r.CL) || 0,
        Number(r.EL) || 0,
        Number(r.Total_Leave) || 0,
        Number(r.LOP) || 0,
        Number(r.OD) || 0,
        Number(r.COF) || 0,
        Number(r.PL) || 0,
        Number(r.CL_Opening) || 0,
        Number(r.CL_Closing) || 0,
        Number(r.EL_Opening) || 0,
        Number(r.EL_Closing) || 0
      ]);
    });

    // Grand Total Row
    data.push([
      'Total',
      `${this.totalEmployees} Employees`,
      '',
      '',
      '',
      '',
      '',
      '',
      this.totalCL,
      this.totalEL,
      this.grandTotalLeave,
      this.totalLOP,
      this.totalOD,
      this.totalCOF,
      this.totalPL,
      '',
      '',
      '',
      ''
    ]);

    const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(data);
    const wb: XLSX.WorkBook = {
      Sheets: { 'Leave Summary': ws },
      SheetNames: ['Leave Summary']
    };

    // Second sheet for detailed drill-down (without remarks)
    if (this.detailRows && this.detailRows.length > 0) {
      const detailData: any[] = [];
      detailData.push([
        'S.No',
        'Employee Code',
        'Employee Name',
        'Department',
        'Leave Date',
        'Day',
        'Leave Type',
        'Days',
        'Duration',
        'Punches',
        'Updated By'
      ]);

      this.detailRows.forEach((d, idx) => {
        detailData.push([
          idx + 1,
          d.emp_code,
          d.emp_name,
          d.emp_department,
          d.Formatted_Date,
          d.Day_Name,
          d.Leave_Type,
          Number(d.Days) || 0,
          d.Duration,
          d.Punches,
          d.Updated_By
        ]);
      });

      const wsDetail: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(detailData);
      wb.Sheets['Leave Details'] = wsDetail;
      wb.SheetNames.push('Leave Details');
    }

    const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob: Blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
    });
    FileSaver.saveAs(blob, `Leave_Summary_Report_${this.From_Date}_to_${this.To_Date}.xlsx`);
    this.toastr.success('Leave Summary Report exported successfully', 'Export Complete');
  }
}
