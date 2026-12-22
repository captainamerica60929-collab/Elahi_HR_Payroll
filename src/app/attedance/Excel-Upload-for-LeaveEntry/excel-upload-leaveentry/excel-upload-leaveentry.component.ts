import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import * as XLSX from 'xlsx';


import { AppService } from 'src/app/app.service';
import FileSaver, { saveAs } from 'file-saver';
interface WeekOffUploadRow {
  rowNumber: number;
  CL_Balance: Number;
  EL_Balance: Number;
  employeeCode: string;
  employeeName: string;
  Leave_year: Number;
  CL_Allowed: Number;
  EL_Allowed: Number;
  isValid: boolean;
  errors: string[];
}
@Component({
  selector: 'app-excel-upload-leaveentry',
  templateUrl: './excel-upload-leaveentry.component.html',
  styleUrls: ['./excel-upload-leaveentry.component.scss']
})
export class ExcelUploadLeaveentryComponent implements OnInit {

  @ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;
public Shift_Data: any = [];
  private shiftLookup = new Set<string>();
  private EmployeecodelLookup = new Set<string>();
  public selectedFileName = '';
  public uploadInProgress = false;
  public parseMessage = '';
  public weekOffRows: WeekOffUploadRow[] = [];

  private readonly headerAliases = {
    employeeCode: ['employee code', 'emp code', 'code'],
    employeeName: ['employee name', 'emp name', 'name'],
    Leave_year: ['year','Year','Y'],
    CL_Allowed: ['CL', 'cl allowed'],
    EL_Allowed: ['el', 'el allowed']
  };

  constructor(public appservice: AppService, private toastr: ToastrService, private http: HttpClient) {
     this.Get_CL_EL_Entry_Template();
   }
exportExcel() {
 const data = [];

data.push([
  'Employee Code',
  'Employee Name',
  'Year',
  'CL Allowed',
  'EL Allowed',
  'CL Balance',
  'EL Balance'
]);

this.Excel_Format_Data.forEach((row: any) => {
  data.push([
    row.emp_code,
    row.emp_Name,
    row.Leave_year,
    0,
    0,
    row.CL_REMAINING,
    row.EL_REMAINING
  ]);
});

  const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(data);
  const wb: XLSX.WorkBook = {
    Sheets: { 'Leave Entry Upload': ws },
    SheetNames: ['Leave Entry Upload']
  };

  const excelBuffer = XLSX.write(wb, {
    bookType: 'xlsx',
    type: 'array'
  });

  const blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });

  FileSaver.saveAs(blob, 'Excel Upload.xlsx');
}
public Excel_Format_Data :any=[];
Get_CL_EL_Entry_Template() {
  this.appservice.get("Api/Master/Get_Format_ofLeaveEntry?branch=" + this.appservice.branch_id).subscribe((res: any) => {
    
    if (res ) {
      this.Excel_Format_Data = res;
      console.log('Template Data:', res);
      // Handle the template data
    } else {
      this.toastr.error('Failed to fetch the template.', 'Msg', { timeOut: 3000 });
    }
  });

}
  ngOnInit(): void {
    this.Get_Shift_Details();
    this.Get_Emp_code();
   
  }
 Get_Shift_Details(){
      this.appservice.get("Api/Master/Get_Shift_Details?branch=" + this.appservice.branch_id).subscribe((res: any) => {
        this.Shift_Data = this.extractShiftRecords(res);
        this.shiftLookup = this.buildShiftLookup(this.Shift_Data);
      });
  }
 public Employee_code:any =[];
 Get_Emp_code(){
    this.appservice.get("Api/Master/Get_Employee_Codes?branch=" + this.appservice.branch_id).subscribe((res: any) => {
      this.Employee_code =res
       this.EmployeecodelLookup=this.buildEmployeeLookup(res);
    });
  }
  get validRowsCount(): number {
    return this.weekOffRows.filter((row) => row.isValid).length;
  }

  get invalidRowsCount(): number {
    return this.weekOffRows.filter((row) => !row.isValid).length;
  }

  openFilePicker(): void {
    if (this.fileInput && this.fileInput.nativeElement) {
      this.fileInput.nativeElement.click();
    }
  }

  clearFile(): void {
    this.selectedFileName = '';
    this.parseMessage = '';
    this.weekOffRows = [];

    if (this.fileInput && this.fileInput.nativeElement) {
      this.fileInput.nativeElement.value = '';
    }
  }

  onFileChange(event: any): void {
    const file: File = event?.target?.files?.[0];

    if (!file) {
      return;
    }

    const isExcelFile = /\.(xlsx|xls)$/i.test(file.name);
    if (!isExcelFile) {
      this.toastr.error('Please upload a valid Excel file.', 'Msg', { timeOut: 3000 });
      this.clearFile();
      return;
    }

    this.selectedFileName = file.name;
    this.readExcelFile(file);
  }

  uploadToApi(): void {
    if (!this.weekOffRows.length) {
      this.toastr.error('Please upload an Excel file first.', 'Msg', { timeOut: 3000 });
      return;
    }

    const invalidRows = this.weekOffRows.filter((row) => !row.isValid);
    if (invalidRows.length) {
      this.toastr.error('Please fix the validation errors before posting.', 'Msg', { timeOut: 3000 });
      return;
    }

    const payload = {
      Company: this.appservice.Company,
      Company_ID: this.appservice.Company,
      Created_by: this.appservice.CREATED_BY,
      Table_Name: 'employee_leave_balance',
      Records: this.weekOffRows.map((row) => ({
        Employee_Code: row.employeeCode,
        Employee_Name: row.employeeName,
        Leave_year: row.Leave_year,
        CL_Allowed: Number(row.CL_Allowed) + Number(row.CL_Balance),
        EL_Allowed: Number(row.EL_Allowed) + Number(row.EL_Balance),
        Branch:this.appservice.branch_id
      }))
    };

    this.uploadInProgress = true;
    this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });

    this.http.post(this.appservice.Server_URL + 'api/Master/Post_Employee_Leave_Balance_Upload', payload, { headers: this.appservice.headers })
      .subscribe(
        (res: any) => {
          this.uploadInProgress = false;

          if (res === 'True' || res?.status === 'True' || res?.success === true) {
            this.toastr.success('Excel data posted successfully.', 'Msg', { timeOut: 3000 });
            this.clearFile();
          } else {
            this.toastr.success('Upload request sent successfully.', 'Msg', { timeOut: 3000 });
          }
        },
        (response) => {
          this.uploadInProgress = false;
          this.toastr.error('Error while posting uploaded data.', response, { timeOut: 3000 });
        }
      );
  }
  private readExcelFile(file: File): void {
    const reader = new FileReader();

    reader.onload = (event: any) => {
      try {
        const workbook = XLSX.read(event.target.result, { type: 'array' });

        if (!workbook.SheetNames.length) {
          this.parseMessage = 'The selected workbook does not contain any sheet.';
          this.toastr.error(this.parseMessage, 'Msg', { timeOut: 3000 });
          this.weekOffRows = [];
          return;
        }

        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1, defval: '' });

        this.weekOffRows = this.mapRows(rows);

        if (!this.weekOffRows.length) {
          this.toastr.warning('No data rows were found in the uploaded file.', 'Msg', { timeOut: 3000 });
          return;
        }

        const invalidRows = this.weekOffRows.filter((row) => !row.isValid);
        if (invalidRows.length) {
          this.toastr.warning(`Uploaded file has ${invalidRows.length} invalid row(s). Please review the grid.`, 'Msg', { timeOut: 4000 });
        } else {
          this.toastr.success(`File loaded successfully with ${this.weekOffRows.length} row(s).`, 'Msg', { timeOut: 3000 });
        }
      } catch (error) {
        this.weekOffRows = [];
        this.parseMessage = 'Unable to read the selected Excel file.';
        this.toastr.error(this.parseMessage, 'Msg', { timeOut: 3000 });
      }
    };

    reader.readAsArrayBuffer(file);
  }

  private mapRows(rows: any[][]): WeekOffUploadRow[] {
    if (!rows || rows.length < 2) {
      this.parseMessage = 'The uploaded file must contain a header row and at least one data row.';
      return [];
    }

    const headerRow = rows[0].map((header) => this.normalizeText(header));
    const employeeCodeIndex = this.findHeaderIndex(headerRow, this.headerAliases.employeeCode);
    const employeeNameIndex = this.findHeaderIndex(headerRow, this.headerAliases.employeeName);
    const Leave_Year = this.findHeaderIndex(headerRow, this.headerAliases.Leave_year);
    const CL_Allowed = this.findHeaderIndex(headerRow, this.headerAliases.CL_Allowed);
    const EL_Allowed = this.findHeaderIndex(headerRow, this.headerAliases.EL_Allowed);
    const CL_Balance = this.findHeaderIndex(headerRow, ['CL Balance']);
    const EL_Balance = this.findHeaderIndex(headerRow, ['EL Balance']);

    const missingHeaders: string[] = [];
    if (employeeCodeIndex < 0) { missingHeaders.push('Employee Code'); }
    if (employeeNameIndex < 0) { missingHeaders.push('Employee Name'); }
    if (Leave_Year < 0) { missingHeaders.push('Year'); }
    if (CL_Allowed < 0) { missingHeaders.push('CL Allowed'); }
    if (EL_Allowed < 0) { missingHeaders.push('EL Allowed'); }
    if(CL_Balance < 0) { missingHeaders.push('CL Balance'); }
    if(EL_Balance < 0) { missingHeaders.push('EL Balance'); }

    if (missingHeaders.length) {
      this.parseMessage = `Missing required column(s): ${missingHeaders.join(', ')}`;
      this.toastr.error(this.parseMessage, 'Msg', { timeOut: 4000 });
      return [];
    }

    const mappedRows = rows.slice(1)
      .filter((row) => row && row.some((cell) => this.hasValue(cell)))
      .map((row, index) => this.validateRow({
        rowNumber: index + 2,
        employeeCode: this.toText(row[employeeCodeIndex]),
        employeeName: this.toText(row[employeeNameIndex]),
        Leave_year: this.tonumber(row[Leave_Year]),
        CL_Allowed: this.tonumber(row[CL_Allowed]),
        EL_Allowed: this.tonumber(row[EL_Allowed]),
        CL_Balance: this.tonumber(row[CL_Balance]),
        EL_Balance: this.tonumber(row[EL_Balance]),
      }));

    this.parseMessage = mappedRows.length ? '' : 'No valid data rows were found in the uploaded file.';
    return mappedRows;
  }

  private validateRow(row: Omit<WeekOffUploadRow, 'isValid' | 'errors'>): WeekOffUploadRow {
    const errors: string[] = [];

    if (!this.hasValue(row.employeeCode)) {
      errors.push('Employee code is required');
    }
    else if (!this.isValidempcode(row.employeeCode)){
      errors.push('Employee code Mismatch');
    }

    if (!this.hasValue(row.employeeName)) {
      errors.push('Employee name is required');
    }

    if (!this.hasValue(row.Leave_year)) {
      errors.push('Shift is required');
     } 
     //else if (!this.isValidShift(row.Leave_year)) {
    //   errors.push('Shift does not match master data');
    // }

    if (!this.hasValue(row.CL_Allowed)) {
      errors.push('Week off is required');
    }

    if (!this.hasValue(row.EL_Allowed)) {
      errors.push('Week off date is required');
    }

    return {
      ...row,
      isValid: errors.length === 0,
      errors
    };
  }

  private findHeaderIndex(headers: string[], aliases: string[]): number {
    return headers.findIndex((header) => aliases.includes(header));
  }

  private extractShiftRecords(response: any): any[] {
    if (Array.isArray(response)) {
      return response;
    }

    if (response?.record && Array.isArray(response.record)) {
      return response.record;
    }

    if (typeof response === 'string') {
      try {
        const parsed = JSON.parse(response);
        if (Array.isArray(parsed)) {
          return parsed;
        }

        if (parsed?.record && Array.isArray(parsed.record)) {
          return parsed.record;
        }
      } catch {
        return [];
      }
    }

    return [];
  }

  private buildShiftLookup(shifts: any[]): Set<string> {
    const lookup = new Set<string>();

    (shifts || []).forEach((shift) => {
      if (!shift) {
        return;
      }

      if (typeof shift === 'string' || typeof shift === 'number') {
        const value = this.normalizeText(shift);
        if (value) {
          lookup.add(value);
        }
        return;
      }

      Object.keys(shift).forEach((key) => {
        const keyParts = key.toLowerCase().split(/[^a-z0-9]+/).filter((part) => !!part);
        const lastPart = keyParts[keyParts.length - 1];

        if (!['shift', 'name', 'code'].includes(lastPart)) {
          return;
        }

        const value = shift[key];
        if (this.hasValue(value)) {
          lookup.add(this.normalizeText(value));
        }
      });
    });

    return lookup;
  }
  
  private buildEmployeeLookup(shifts: any[]): Set<string> {
    const lookup = new Set<string>();

    (shifts || []).forEach((shift) => {
      if (!shift) {
        return;
      }

      if (typeof shift === 'string' || typeof shift === 'number') {
        const value = this.normalizeText(shift);
        if (value) {
          lookup.add(value);
        }
        return;
      }

      Object.keys(shift).forEach((key) => {
        const keyParts = key.toLowerCase().split(/[^a-z0-9]+/).filter((part) => !!part);
        const lastPart = keyParts[keyParts.length - 1];

        if (!['shift', 'name', 'code'].includes(lastPart)) {
          return;
        }

        const value = shift[key];
        if (this.hasValue(value)) {
          lookup.add(this.normalizeText(value));
        }
      });
    });

    return lookup;
  }

  private isValidShift(value: any): boolean {
    const shiftValue = this.normalizeText(value);
    return !!shiftValue && this.shiftLookup.has(shiftValue);
  }
 private isValidempcode(value: any): boolean {
    const employeecode = this.normalizeText(value);
    return !!employeecode && this.EmployeecodelLookup.has(employeecode);
  }

  private normalizeText(value: any): string {
    return String(value ?? '').trim().toLowerCase();
  }

  private hasValue(value: any): boolean {
    return value !== null && value !== undefined && String(value).trim() !== '';
  }
  private hasValueofnumber(value: any): boolean {
    return value !== null && value !== undefined && Number(value) !== 0.00;
  }


  private toText(value: any): string {
    return this.hasValue(value) ? String(value).trim() : '';
  }
private tonumber(value:any): Number{
  return this.hasValueofnumber(value)?Number(value):0.00
}
  private toDateText(value: any): string {
    if (!this.hasValue(value)) {
      return '';
    }

    if (value instanceof Date && !isNaN(value.getTime())) {
      return this.formatDate(value);
    }

    if (typeof value === 'number') {
      const parsed = XLSX.SSF.parse_date_code(value);
      if (parsed) {
        const year = parsed.y.toString().padStart(4, '0');
        const month = parsed.m.toString().padStart(2, '0');
        const day = parsed.d.toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
    }

    const textValue = String(value).trim();
    const parsedDate = new Date(textValue);
    if (!isNaN(parsedDate.getTime())) {
      return this.formatDate(parsedDate);
    }

    return textValue;
  }

  private formatDate(value: Date): string {
    const year = value.getFullYear().toString().padStart(4, '0');
    const month = (value.getMonth() + 1).toString().padStart(2, '0');
    const day = value.getDate().toString().padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

}
