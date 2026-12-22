import { Component, Type } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';
declare let $: any;
@Component({
  selector: 'app-manual-attedance',
  templateUrl: './manual-attedance.component.html',
  styleUrls: ['./manual-attedance.component.scss']
})
export class ManualAttedanceComponent {
  add: any = {};
  btndisable: boolean = false;
  constructor(private toastr: ToastrService, public appservice: AppService, private http: HttpClient) {
    this.add.nightshift = false;
    this.get_Daily_Attedance_Details();
  }
  public Daily_Attedance_Details_GF = ['emp_code', 'emp_name', 'Department', 'Designation', 'Outtime', 'Intime', 'Sh_shift', 'OverTime', 'lateMinCome', 'EarlyMinCome', 'LateGo', 'EarliarGo', 'Hours'];

  public Punch_Filter: string = "All";
  Daily_Attedance_Details_Rows_All: any[] = [];
  Daily_Attedance_Details_Rows: any[] = [];
  public Summary_Row = [];
  public summaryCards: any = {
    Present: 0,
    Absent: 0,
    WeekOff: 0,
    Leave: 0,
    SinglePunch: 0
  };

  isSinglePunch(row: any): boolean {
    const inTime = (row.am_intime || '').toString().trim();
    const outTime = (row.am_outtime || '').toString().trim();
    const hasIn = inTime !== '' && inTime !== '0' && inTime !== '-';
    const hasOut = outTime !== '' && outTime !== '0' && outTime !== '-';
    return (hasIn && !hasOut) || (!hasIn && hasOut);
  }

  isInOnly(row: any): boolean {
    const inTime = (row.am_intime || '').toString().trim();
    const outTime = (row.am_outtime || '').toString().trim();
    const hasIn = inTime !== '' && inTime !== '0' && inTime !== '-';
    const hasOut = outTime !== '' && outTime !== '0' && outTime !== '-';
    return hasIn && !hasOut;
  }

  isOutOnly(row: any): boolean {
    const inTime = (row.am_intime || '').toString().trim();
    const outTime = (row.am_outtime || '').toString().trim();
    const hasIn = inTime !== '' && inTime !== '0' && inTime !== '-';
    const hasOut = outTime !== '' && outTime !== '0' && outTime !== '-';
    return !hasIn && hasOut;
  }

  applyPunchFilter() {
    if (!this.Daily_Attedance_Details_Rows_All || this.Daily_Attedance_Details_Rows_All.length === 0) {
      this.Daily_Attedance_Details_Rows = [];
      this.Summary_Row = [];
      return;
    }

    if (this.Punch_Filter === 'Single_Punch') {
      this.Daily_Attedance_Details_Rows = this.Daily_Attedance_Details_Rows_All.filter(row => this.isSinglePunch(row));
    } else if (this.Punch_Filter === 'In_Only') {
      this.Daily_Attedance_Details_Rows = this.Daily_Attedance_Details_Rows_All.filter(row => this.isInOnly(row));
    } else if (this.Punch_Filter === 'Out_Only') {
      this.Daily_Attedance_Details_Rows = this.Daily_Attedance_Details_Rows_All.filter(row => this.isOutOnly(row));
    } else {
      this.Daily_Attedance_Details_Rows = [...this.Daily_Attedance_Details_Rows_All];
    }

    this.updateSummaryRows();
  }

  setPunchFilter(filterType: string) {
    if (this.Punch_Filter === filterType) {
      this.Punch_Filter = 'All';
    } else {
      this.Punch_Filter = filterType;
    }
    this.applyPunchFilter();
  }

  updateSummaryRows() {
    this.Summary_Row = [];
    const items = [...new Set(this.Daily_Attedance_Details_Rows.map((item: any) => item.Status))];
    for (let data of items) {
      const count = [...new Set((this.Daily_Attedance_Details_Rows.filter((e: any) => e.Status == data)).map((item: any) => item.emp_code))].length;
      this.Summary_Row.push({ Status: data, Qty: count });
    }
  }

  updateSummaryCounts() {
    let present = 0;
    let absent = 0;
    let weekOff = 0;
    let leave = 0;
    let singlePunch = 0;

    const sourceRows = this.Daily_Attedance_Details_Rows_All && this.Daily_Attedance_Details_Rows_All.length > 0
      ? this.Daily_Attedance_Details_Rows_All
      : this.Daily_Attedance_Details_Rows;

    if (sourceRows && Array.isArray(sourceRows)) {
      sourceRows.forEach((item: any) => {
        const status = (item.Status || '').toString().trim().toUpperCase();
        if (status === 'P' || status === 'PRESENT'|| status === 'OD') {
          present++;
        } else if (status === 'A' || status === 'ABSENT') {
          absent++;
        } else if (status === 'WOFF' || status === 'WO' || status === 'WEEKOFF' || status === 'WEEK OFF' || status === 'WEEK_OFF' || status === 'W') {
          weekOff++;
        } else if (status === 'L' || status === 'LV' || status === 'LEAVE' || status === 'CL' || status === 'SL' || status === 'PL' || status === 'ML' || status === 'EL' || status === 'C/OFF' || status === 'COFF' || status === 'HP' ) {
          leave++;
        } else if (status !== '') {
          leave++;
        }

        if (this.isSinglePunch(item)) {
          singlePunch++;
        }
      });
    }

    this.summaryCards = {
      Present: present,
      Absent: absent,
      WeekOff: weekOff,
      Leave: leave,
      SinglePunch: singlePunch
    };
  }

  get_Daily_Attedance_Details() {
    this.appservice.isload = true;
    this.Daily_Attedance_Details_Rows = [];
    this.Daily_Attedance_Details_Rows_All = [];
    this.appservice.get("Api/Payroll/get_Daily_Attedance_Details?Date=" + this.appservice.T_Date + "&branch=" + this.appservice.filter_branch + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift + "&isweek=" + this.appservice.isweekend + "&Type=" + (this.appservice.S_Type || '0')).subscribe((res: any) => {
      this.Daily_Attedance_Details_Rows_All = JSON.parse(res).record || [];
      this.updateSummaryCounts();
      this.applyPunchFilter();
      this.appservice.isload = false;
    });
  }

  Save_Manual_Rec() {
    this.add.Company = this.appservice.Company;
    this.add.Company_ID = this.appservice.Company;
    this.add.Created_by = this.appservice.CREATED_BY;
    this.add.Table_Name = "Device_Logs";
    this.add.ColumnPerfix = "dl_";
    this.add.dl_branch = this.appservice.branch_id;
    this.add.Date = this.appservice.T_Date;
    console.log(this.appservice.headers)
    this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });
    this.btndisable = true;
    this.http.post(this.appservice.Server_URL + 'api/Payroll/Post_Manual_Entry', this.add, { headers: this.appservice.headers })
      .subscribe(
        (val: string) => {
          this.btndisable = false;
          if (val == "True") {
            this.toastr.success("Details Salved Success", 'Msg');
            this.Close_Customer_Module();
            this.get_Daily_Attedance_Details();
            this.add.Intime = "";
            this.add.Outtime = "";
          }
          else {
            this.toastr.error(val, "Error", { timeOut: 3000 });
          }
        },
        response => {
          this.toastr.error('Error ', response, {
            timeOut: 3000
          });
        });

  }

  Save_Level_Type() {
    this.add.Company = this.appservice.Company;
    this.add.Company_ID = this.appservice.Company;
    this.add.Created_by = this.appservice.CREATED_BY;
    this.add.Table_Name = "Attendance_Master";
    this.add.Date = this.appservice.T_Date;
    this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });
    this.btndisable = true;
    this.http.post(this.appservice.Server_URL + 'api/Payroll/Post_Level_Type', this.add, { headers: this.appservice.headers })
      .subscribe(
        (val: string) => {
          this.btndisable = false;
          if (val == "True") {
            this.toastr.success("Details Salved Success", 'Msg');
            this.Close_Customer_Module();
            this.get_Daily_Attedance_Details();
            if (this.appservice.isEdit) {
              this.appservice.back();
            }
            else {
              this.appservice.isEdit = false;


            }
          }
          else {
            this.toastr.error(val, "Error", { timeOut: 3000 });
          }
        },
        response => {
          this.toastr.error('Error ', response, {
            timeOut: 3000
          });
        });

  }
  Open_Customer_Module(data) {
    $('#Manual').modal('show');
    this.add.dl_userid = data.emp_mc_code;
    this.add.Name = data.emp_name;
    this.add.MC_Code = data.emp_mc_code;
    this.add.Emp_Code = data.emp_code;
    this.add.dl_logdate = this.appservice.datetimefromat(data.emp_date)
    this.add.Intime = data.am_intime;
    this.add.Outtime = data.am_outtime;
    this.add.Leave_Type = data.am_status;
  }
  Close_Customer_Module() {
    $('#Manual').modal('hide');
  }
  Daily_Attedance_Details_Export = [
    { Field: 'emp_code', Name: 'Code', Align: "", Type: "text" },
    { Field: 'emp_name', Name: 'Name         ', Align: "", Type: "text" },
    { Field: 'Designation', Name: 'Designation', Align: "", Type: "text" },
    { Field: 'am_punches', Name: 'Punches                 ', Align: "", Type: "text" },
    { Field: 'Hours', Name: 'Hours', Align: "", Type: "text" },
    { Field: 'Minutes', Name: 'Minutes', Align: "", Type: "text" },
    { Field: 'Status', Name: 'Status', Align: "", Type: "text" },

  ];

  export_excel_() {
    window.open(this.appservice.Server_URL + "report/get_Daily_Attedance_Details_Excel?Date=" + this.appservice.T_Date + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift + "&Company=" + this.appservice.Company, "_blank");
  }



  export_excel(data) {
    this.appservice.Excel_Data.Header = this.Daily_Attedance_Details_Export;
    this.appservice.Excel_Data.items = this.appservice.filteredValue(data);
    this.appservice.Excel_Data.Report_Name = "Daily Attedance Details";
    this.appservice.Excel_Data.FileName = "Daily_Attedance_Details";
    this.appservice.export_excel();

  }


  export_pdf(data) {
    this.appservice.Excel_Data.Total_Row = "Total Rows : " + this.appservice.length_of(data);
    this.appservice.Excel_Data.Header = this.Daily_Attedance_Details_Export;
    this.appservice.Excel_Data.items = this.appservice.filteredValue(data);
    this.appservice.Excel_Data.Report_Name = "Daily Attedance Details";
    this.appservice.Excel_Data.FileName = "Daily_Attedance_Details";
    this.appservice.export_pdf();
  }

  ngOnInit(): void {
  }
}

