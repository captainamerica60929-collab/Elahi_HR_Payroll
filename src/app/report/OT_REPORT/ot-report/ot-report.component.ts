import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';
import { CalendarModule } from 'primeng/calendar';
import * as XLSX from 'xlsx';
import FileSaver, { saveAs } from 'file-saver';
declare let $: any;

@Component({
  selector: 'app-ot-report',
  templateUrl: './ot-report.component.html',
  styleUrls: ['./ot-report.component.scss']
})
export class OTReportComponent implements OnInit {

  scrollHeight: string = '350px';
  T_Date;
  add_ot: any = {};
  btndisable: boolean = false;
  selectedRow: any = null;
  @ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;
  exportExcel() {
    const data = [];

    // Excel Header
    data.push([
      '#',
      'Date',
      'Name',
      'Punches',
      'In Time',
      'Out Time',
      'Work Hours',
      this.Late_Punch ? 'Late Punch' : 'OT Status',
      'Status'
    ]);

    // Excel Data
    this.Employee_Punch_Rows.forEach((row: any, index: number) => {
      data.push([
        index + 1,
        row.Date,
        row.Name,
        row.Punches,
        row.Intime,
        row.Outtime,
        row.WorkMin,
        this.Late_Punch ? row.LATE_PUNCH : row.OverTime,
        row.Status
      ]);
    });

    const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(data);

    const wb: XLSX.WorkBook = {
      Sheets: {
        'Punch Details': ws
      },
      SheetNames: ['Punch Details']
    };

    const excelBuffer = XLSX.write(wb, {
      bookType: 'xlsx',
      type: 'array'
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    FileSaver.saveAs(blob, 'Punch Details.xlsx');
  }
  constructor(private toastr: ToastrService, public http: HttpClient, public appservice: AppService) {
    this.T_Date = new Date(appservice.T_Date);
    this.From_Date = this.appservice.T_Date;
    this.To_Date = this.appservice.T_Date;
    // this.get_Daily_Attedance_Details();

    this.get_Employee_Details();
  }
  public Department = "";

  public Employee_Details_Row = [];
  get_Employee_Details() {
    this.appservice.isload = true;
    this.Employee_Details_Row = [];
    this.appservice.get("Api/Master/get_Employee_Details1?branch=" + this.appservice.filter_branch).subscribe((res: any) => {
      this.Employee_Details_Row = JSON.parse(res).record;

      this.appservice.isload = false;
    });
  }

  get_Employee_Details_on_Department_Change() {
    console.log(this.Department);
    this.appservice.isload = true;
    this.Employee_Details_Row = [];

    this.appservice.get("Api/Master/Get_Employee_code_on_Department?branch=" + this.appservice.filter_branch + "&Department=" + this.Department).subscribe((res: any) => {
      this.Employee_Details_Row = JSON.parse(res).record;

      this.appservice.isload = false;
    });
  }
  public Employee_Punch_Rows = [];
  public Employee_Punch_Count = 0;
  public Summary_Row = [];
  public From_Date: any;
  public To_Date: any;
  public Total_OT_Hours: any;
  // get_Emp_Punch_Details() {
  //   this.appservice.isload = true;
  //   this.Employee_Punch_Rows=[];
  //   this.Employee_Punch_Count = 0;
  //   this.Late_Punch=false;
  //  var Month=this.appservice.get_dt(this.T_Date)
  //   this.appservice.get("Api/Reports/Get_OT_and_LatePunch_Details?Fromdate=" + this.From_Date + "&Todate=" + this.To_Date + "&branch=" + this.appservice.filter_branch + "&Department=" + this.appservice.S_Department + "&EMP=" + this.appservice.S_Employee_Code).subscribe((res: any) => {
  //   this.Employee_Punch_Rows = JSON.parse(res).record;
  //   const you = JSON.parse(res).record;
  //  // this.Total_OT_Hours=this.Employee_Punch_Rows.reduce((total, item) => total + parseFloat(item.OverTime || 0), 0);
  //  this.Total_OT_Hours = you[0].Total_OT_Hours;
  //   try{
  //     this.Employee_Punch_Count=this.Employee_Punch_Rows.length;

  //   }catch{}


  //   this.Summary_Row = [];

  //   var Item = [...new Set(this.Employee_Punch_Rows.map(item => item.Status))];
  //   this.Summary_Row = [];
  //   for (let data of Item) {
  //     var count = [...new Set((this.Employee_Punch_Rows.filter(e => e.Status == data)).map(item => item.Date))].length;
  //     this.Summary_Row.push({ Status: data, Qty: count })

  //   }
  //   this.appservice.isload = false;
  //   });
  // }
  get_Emp_Punch_Details() {

    this.appservice.isload = true;
    this.Employee_Punch_Rows = [];
    this.Employee_Punch_Count = 0;
    this.Late_Punch = false;

    var Month = this.appservice.get_dt(this.T_Date);

    this.appservice.get(
      "Api/Reports/Get_OT_and_LatePunch_Details?Fromdate=" +
      this.From_Date +
      "&Todate=" +
      this.To_Date +
      "&branch=" +
      this.appservice.filter_branch +
      "&Department=" +
      this.appservice.S_Department +
      "&EMP=" +
      this.appservice.S_Employee_Code
    ).subscribe((res: any) => {

      this.Employee_Punch_Rows = JSON.parse(res).record;

      // Calculate total OT from OverTime
      let totalMinutes = 0;

      this.Employee_Punch_Rows.forEach(item => {

        if (item.OverTime) {

          const parts = item.OverTime.toString().split(':');

          if (parts.length >= 2) {

            const hours = parseInt(parts[0], 10) || 0;
            const minutes = parseInt(parts[1], 10) || 0;

            totalMinutes += (hours * 60) + minutes;
          }
        }
      });

      // Convert minutes to HH:mm
      const totalHours = Math.floor(totalMinutes / 60);
      const totalMins = totalMinutes % 60;

      this.Total_OT_Hours =
        `${totalHours.toString().padStart(2, '0')}:${totalMins.toString().padStart(2, '0')}`;


      try {
        this.Employee_Punch_Count = this.Employee_Punch_Rows.length;
      } catch { }


      this.Summary_Row = [];

      var Item = [
        ...new Set(
          this.Employee_Punch_Rows.map(item => item.Status)
        )
      ];

      this.Summary_Row = [];

      for (let data of Item) {

        var count = [
          ...new Set(
            this.Employee_Punch_Rows
              .filter(e => e.Status == data)
              .map(item => item.Date)
          )
        ].length;

        this.Summary_Row.push({
          Status: data,
          Qty: count
        });
      }

      this.appservice.isload = false;

    });
  }
  public Late_Punch: boolean = false;
  get_Emp_Late_Punch_Details() {
    this.appservice.isload = true;
    this.Employee_Punch_Rows = [];
    this.Employee_Punch_Count = 0;
    this.Late_Punch = true;
    var Month = this.appservice.get_dt(this.T_Date)
    this.appservice.get("Api/Reports/Get_LatePunch_Details?Fromdate=" + this.From_Date + "&Todate=" + this.To_Date + "&branch=" + this.appservice.filter_branch + "&Department=" + this.appservice.S_Department + "&EMP=" + this.appservice.S_Employee_Code).subscribe((res: any) => {
      this.Employee_Punch_Rows = JSON.parse(res).record;
      try {
        this.Employee_Punch_Count = this.Employee_Punch_Rows.length;

      } catch { }


      this.Summary_Row = [];

      var Item = [...new Set(this.Employee_Punch_Rows.map(item => item.Status))];
      this.Summary_Row = [];
      for (let data of Item) {
        var count = [...new Set((this.Employee_Punch_Rows.filter(e => e.Status == data)).map(item => item.Date))].length;
        this.Summary_Row.push({ Status: data, Qty: count })

      }
      this.appservice.isload = false;
    });
  }

  Employee_Punch_Details_Export = [
    { Field: 'Date', Name: 'Date     ', Align: "", Type: "Date" },
    { Field: 'Punches', Name: 'Punches                        ', Align: "", Type: "text" },
    { Field: 'Hours', Name: 'Hours', Align: "", Type: "text" },
    { Field: 'Minutes', Name: 'Minutes', Align: "", Type: "text" },
    { Field: 'Status', Name: 'Status', Align: "", Type: "text" },

  ];

  Print_PDF() {
    var Employee_Name = "";
    try {
      Employee_Name = this.Employee_Details_Row.filter(e => e.emp_code == this.appservice.S_Employee_Code)[0].emp_name;
    } catch { }
    this.appservice.Excel_Data.Total_Row = "Total Rows : " + this.Employee_Punch_Rows.length;
    this.appservice.Excel_Data.Header = this.Employee_Punch_Details_Export;
    this.appservice.Excel_Data.items = this.Employee_Punch_Rows;
    this.appservice.Excel_Data.Report_Name = "Employee Punch Details \n " + Employee_Name;
    this.appservice.Excel_Data.FileName = "Employee_Punch_Details";
    this.appservice.export_pdf();
    //  var Month=this.appservice.get_dt(this.T_Date)
    //  window.open(this.appservice.Server_URL + "report/Print_Emp_Punch_PDF?Month="+Month+"&Company=" + this.appservice.Company+"&Emp_Code="+this.appservice.S_Employee_Code );

  }


  Print_Monthly_Slip() {
    var Month = this.appservice.get_dt(this.T_Date)
    window.open(this.appservice.Server_URL + "report/print_employee?Date=" + Month + "&Employee_Code=" + this.appservice.S_Employee_Code + "&branch=" + this.appservice.filter_branch + "&Company=" + this.appservice.Company);
  }

  // Open_OT_Module(data: any) {
  //   this.selectedRow = data;
  //   this.add_ot = {
  //     Emp_Code: data.Emp_Code || data.Code || data.emp_code,
  //     Name: data.Name,
  //     Date: data.Date,
  //     OverTime: data.OverTime && data.OverTime !== '00:00' ? data.OverTime : ''
  //   };
  //   console.log("THE OVER TIME ------------------ ", data.OverTime);
  //   $('#ManualOTModal').modal('show');
  // }

  otTimeError: string = '';

  onOTTimeInput(event: any) {
    if (this.add_ot && this.add_ot.OverTime !== undefined && this.add_ot.OverTime !== null) {
      let val = this.add_ot.OverTime.toString().replace(/[^0-9:]/g, '');
      const colonCount = (val.match(/:/g) || []).length;
      if (colonCount > 1) {
        const first = val.indexOf(':');
        val = val.substring(0, first + 1) + val.substring(first + 1).replace(/:/g, '');
      }
      this.add_ot.OverTime = val;
      this.otTimeError = '';
    }
  }

  validateOTTime(): boolean {
    if (this.add_ot.OverTime === null || this.add_ot.OverTime === undefined || this.add_ot.OverTime.toString().trim() === '') {
      this.otTimeError = 'Please enter OT hours';
      this.toastr.error('Please enter OT hours', 'Validation Error');
      return false;
    }

    const otVal = this.add_ot.OverTime.toString().trim();
    const regex = /^\d{1,3}:[0-5]\d$/;
    if (!regex.test(otVal)) {
      this.otTimeError = 'Please enter OT hours in valid HH:mm format (e.g. 00:00, 01:30)';
      this.toastr.error('Please enter OT hours in valid HH:mm format (e.g. 00:00, 01:30)', 'Validation Error');
      return false;
    }

    this.otTimeError = '';
    return true;
  }

  Open_OT_Module(data: any) {

    this.selectedRow = data;
    this.otTimeError = '';

    let otTime = '00:00';

    if (data.OverTime !== null && data.OverTime !== undefined && data.OverTime.toString().trim() !== '') {
      const raw = data.OverTime.toString().trim();

      // If API gives something like 1899-12-30T04:31:00
      if (raw.includes('T')) {
        const timePart = raw.split('T')[1];
        if (timePart) {
          const parts = timePart.substring(0, 5).split(':');
          otTime = parts[0].padStart(2, '0') + ':' + (parts[1] || '00').padStart(2, '0');
        }
      } else if (raw.includes(':')) {
        const parts = raw.split(':');
        otTime = parts[0].padStart(2, '0') + ':' + (parts[1] || '00').padStart(2, '0');
      } else if (!isNaN(Number(raw))) {
        const num = parseFloat(raw);
        const h = Math.floor(num / 60);
        const m = Math.round(num % 60);
        otTime = h.toString().padStart(2, '0') + ':' + m.toString().padStart(2, '0');
      }
    }

    this.add_ot = {
      Emp_Code: data.Emp_Code || data.Code || data.emp_code,
      Name: data.Name,
      Date: data.Date,
      OverTime: otTime
    };

    console.log("THE OVER TIME:", data.OverTime);
    console.log("TIME INPUT VALUE:", this.add_ot.OverTime);

    $('#ManualOTModal').modal('show');
  }
  Close_OT_Module() {
    this.otTimeError = '';
    $('#ManualOTModal').modal('hide');
  }

  Save_Manual_OT() {
    if (!this.validateOTTime()) {
      return;
    }

    // Normalize format to HH:mm (e.g. 1:15 -> 01:15)
    const parts = this.add_ot.OverTime.toString().trim().split(':');
    const formattedOT = parts[0].padStart(2, '0') + ':' + parts[1].padStart(2, '0');
    this.add_ot.OverTime = formattedOT;

    this.btndisable = true;
    this.add_ot.Company = this.appservice.Company;
    this.add_ot.Created_by = this.appservice.CREATED_BY;

    this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });
    this.http.post(this.appservice.Server_URL + 'api/Payroll/Post_Manual_OT', this.add_ot, { headers: this.appservice.headers })
      .subscribe(
        (val: any) => {
          this.btndisable = false;
          let resStr = typeof val === 'string' ? val : JSON.stringify(val);
          if (resStr === 'True' || resStr.includes('True') || val === true) {
            this.toastr.success('OT details saved successfully', 'Msg');
            if (this.selectedRow) {
              this.selectedRow.OverTime = this.add_ot.OverTime;
            }
            this.Close_OT_Module();
            this.recalculateTotalOT();
          } else {
            this.toastr.error(resStr || 'Failed to save OT details', 'Error', { timeOut: 3000 });
          }
        },
        error => {
          this.btndisable = false;
          this.toastr.error('Error saving OT details', 'Error', { timeOut: 3000 });
        }
      );
  }

  recalculateTotalOT() {
    let totalMinutes = 0;
    this.Employee_Punch_Rows.forEach((row: any) => {
      if (row.OverTime && row.OverTime.includes(':')) {
        let parts = row.OverTime.split(':');
        let h = parseInt(parts[0], 10) || 0;
        let m = parseInt(parts[1], 10) || 0;
        totalMinutes += (h * 60) + m;
      }
    });
    let hours = Math.floor(totalMinutes / 60);
    let mins = totalMinutes % 60;
    this.Total_OT_Hours = (hours < 10 ? '0' + hours : hours) + ':' + (mins < 10 ? '0' + mins : mins);
  }

  ngOnInit(): void {
  }

}

