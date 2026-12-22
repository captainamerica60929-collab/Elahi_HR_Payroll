import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AppService } from 'src/app/app.service';

@Component({
  selector: 'app-pay-slip-generation',
  templateUrl: './pay-slip-generation.component.html',
  styleUrls: ['./pay-slip-generation.component.scss']
})
export class PaySlipGenerationComponent implements OnInit {
  @ViewChild('dt') dt: any;
  T_Date;
  public S_btndisable: boolean = false;
  public G_btndisable: boolean = false;
  public M_btndisable: boolean = false;
  public From_Date:string="";
  public summary = {
    totalSalary: 0,
    totalOT: 0,
    totalNetSalary: 0,
    totalESI: 0,
    totalPF: 0,
    totalPT: 0,
    totalLWF: 0,
    totalTDS: 0,
    totalCanteen: 0,
    totalAdvance: 0
  };
  constructor(private toastr: ToastrService, public appservice: AppService, private http: HttpClient) {
    //this.T_Date = new Date(appservice.T_Date);
     this.From_Date=this.appservice.T_Date;
   this.T_Date=this.appservice.T_Date;
    this.get_Monthly_Salary_Details();
  }
  public Monthly_Salary_Details_GF = ['Code', 'Name', 'Designation', 'Department'];
  public Emp_Category = "All";
  Monthly_Salary_Details_Rows = [];
  get_Monthly_Salary_Details() {
    this.appservice.isload = true;
    this.Monthly_Salary_Details_Rows = [];
    var Month = this.appservice.get_dt(this.T_Date)
    this.S_btndisable = true;
    this.appservice.get("Api/Payroll/get_Monthly_Salary_Details?Month=" + Month + "&branch=" + this.appservice.filter_branch + "&Category=" + this.Emp_Category).subscribe((res: any) => {
      this.Monthly_Salary_Details_Rows = JSON.parse(res).record || [];
      this.calculateSummary();
      this.S_btndisable = false;
      this.appservice.isload = false;
    }, () => {
      this.S_btndisable = false;
      this.appservice.isload = false;
    });
  }

  calculateSummary() {
    const rows: any[] = (this.dt && this.dt.filteredValue) ? this.dt.filteredValue : (this.Monthly_Salary_Details_Rows || []);
    const s = {
      totalSalary: 0,
      totalOT: 0,
      totalNetSalary: 0,
      totalESI: 0,
      totalPF: 0,
      totalPT: 0,
      totalLWF: 0,
      totalTDS: 0,
      totalCanteen: 0,
      totalAdvance: 0
    };
    for (const r of rows) {
      s.totalSalary += Number(r.Total_Salar_Earned) || 0;
      s.totalOT += Number(r.E_OT_Amount) || 0;
      s.totalNetSalary += Number(r.Take_Home) || 0;
      s.totalESI += Number(r.D_ESI) || 0;
      s.totalPF += Number(r.D_PF) || 0;
      s.totalPT += Number(r.D_Pro_Tax) || 0;
      s.totalLWF += Number(r.D_Other2 != null ? r.D_Other2 : r.D_Welfare) || 0;
      s.totalTDS += Number(r.D_TDS) || 0;
      s.totalCanteen += Number(r.F_Deduct != null ? r.F_Deduct : r.D_Cateen) || 0;
      s.totalAdvance += (Number(r.D_Advance) || 0) + (Number(r.Advance) || 0);
    }
    this.summary = s;
  }

  Monthly_Salary_Details_Export = [
    { Field: 'Code', Name: 'Code', Align: "", Type: "text" },
    { Field: 'Name', Name: 'Employee', Align: "", Type: "text" },
    { Field: 'Designation', Name: 'Designation', Align: "", Type: "text" },

  ];

  // Send payslip email for a single employee
  send_mail(empCode) {
    this.toastr.info("Sending payslip email...", "Information");
    var Month = this.appservice.get_dt(this.T_Date);
    var data = {
      Month: Month,
      Emp_Code: empCode,
      Branch_Id: this.appservice.filter_branch,
      Company: this.appservice.Company,
      PaySlip_Format: this.appservice.PaySlip_Format
    };

    this.http.post(this.appservice.Server_URL + 'api/Payroll/Send_PaySlip_Email', data)
      .subscribe(
        (res: string) => {
          if (res === "Mail Sent") {
            this.toastr.success("Payslip email sent successfully!", "Success");
          } else if (res.startsWith("Error:")) {
            this.toastr.error(res, "Error", { timeOut: 5000 });
          } else {
            this.toastr.warning(res, "Warning", { timeOut: 5000 });
          }
        },
        error => {
          this.toastr.error("Failed to send email. Please try again.", "Error", { timeOut: 3000 });
        });
  }

  export_excel() {
    this.appservice.Excel_Data.Header = this.Monthly_Salary_Details_Export;
    this.appservice.Excel_Data.items = this.Monthly_Salary_Details_Rows;
    this.appservice.Excel_Data.Report_Name = "Monthly Salary Details";
    this.appservice.Excel_Data.FileName = "Monthly_Salary_Details";
    this.appservice.export_excel();
  }

  Generate_Pay_Slip() {
    this.appservice.isload = true;
    var Month = this.appservice.get_dt(this.T_Date)
    this.G_btndisable = true;
    this.appservice.get("Api/Payroll/Generate_Pay_Slip?Month=" + this.From_Date + "&ToDate=" + this.T_Date).subscribe((res: any) => {
      this.appservice.isload = false;
      this.G_btndisable = false;

      this.get_Monthly_Salary_Details()
    });
  }
  Print_Pay_Slip() {
    var Month = this.appservice.get_dt(this.T_Date)
    this.appservice.open_PaySlip_pdf(Month, this.Emp_Category);
  }
  Print_Monthly_Slip() {
    var Month = this.appservice.get_dt(this.T_Date)
    window.open(this.appservice.Server_URL + "report/Print_Monthly_Slip?Month=" + Month + "&Company=" + this.appservice.Company + "&Category=" + this.Emp_Category);
  }
  Print_Pay_Slip_1(data) {
    this.appservice.PaySlip_Format = "Format1";
    var from = this.appservice.get_dt(this.From_Date);
var ToDate=this.appservice.get_dt(this.T_Date)
    this.appservice.open_PaySlip_pdf1(from,ToDate, data);
  }

  // Send payslip emails to all employees
  Send_Mail() {
    this.toastr.info("Sending payslip emails to all employees...", "Information");
    this.M_btndisable = true;
    var Month = this.appservice.get_dt(this.T_Date);
    var data = {
      Month: Month,
      Branch_Id: this.appservice.filter_branch,
      Category: this.Emp_Category,
      Company: this.appservice.Company,
      PaySlip_Format: this.appservice.PaySlip_Format
    };

    this.http.post(this.appservice.Server_URL + 'api/Payroll/Send_All_PaySlip_Emails', data)
      .subscribe(
        (res: string) => {
          this.M_btndisable = false;
          if (res.startsWith("Error:")) {
            this.toastr.error(res, "Error", { timeOut: 5000 });
          } else {
            this.toastr.success(res, "Email Summary", { timeOut: 8000 });
          }
        },
        error => {
          this.M_btndisable = false;
          this.toastr.error("Failed to send emails. Please try again.", "Error", { timeOut: 3000 });
        });
  }

  ngOnInit(): void {
    const fields = this.appservice.get_grid_fields_of('Monthly_Salary_Details'); // Already an array
    fields.forEach(f => {
      if (!this.Monthly_Salary_Details_Export.find(x => x.Field === f.Field)) {
        this.Monthly_Salary_Details_Export.push({
          Field: f.Field,
          Name: f.Name || f.Field,
          Align: f.Align || '',
          Type: f.Type || 'text'
        });
      }
    });

  }
}
