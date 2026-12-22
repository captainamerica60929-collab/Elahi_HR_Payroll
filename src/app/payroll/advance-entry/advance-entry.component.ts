import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';
declare let $: any;
@Component({
  selector: 'app-advance-entry',
  templateUrl: './advance-entry.component.html',
  styleUrls: ['./advance-entry.component.scss']
})
export class AdvanceEntryComponent implements OnInit {

  add: any = {};
  constructor(public confirmationService: ConfirmationService, private http: HttpClient, private toastr: ToastrService, public appservice: AppService, private router: Router, private route: ActivatedRoute) {
    this.get_Employee_Details();
    this.add.Date=appservice.T_Date;
  }
  onEdit(data) {
    this.add = data;
    this.add.Date = this.appservice.datefromat(data.Date);

   // this.add.Date = data.Date;

  }
  onDelete(item) {
    this.confirmationService.confirm({
      message: 'Are you sure that you want to delete press Yes?',
      accept: () => {
        this.Delete(item)
      }
    });
  }
  Delete(item) {
    this.appservice.get("Api/Payroll/delete_Advance_Details?ID=" + item).subscribe((res: any) => {
      this.get_Advance_Details();
    });
  }

  // View Advance Entry Details
  onView(rowDataID) {
    this.getAdvanceEntryDetails(rowDataID);
  }
Close_Customer_Module() {
    $('#Customer_Module').modal('hide');
  }
  public Employee_Details: any = {};
  public Filter: any = ['emp_name', 'AE_Emp_Code', 'AE_Created_Date', 'AE_NoOfMonth', 'AE_Category', 'AE_No_of_InstallmentPayment'];
  // API call to fetch advance entry details by ID
  getAdvanceEntryDetails(id: any) {
    this.appservice.get("Api/Payroll/get_Advance_Details_ByID?ID=" + id).subscribe(
      (res: any) => {
        const response = res;
        if (response && response.length > 0) {
$('#Customer_Module').modal('show');
          const data = response;
          this.Employee_Details ={
  emp_name: data[0].emp_name || '',
  Emp_Code: data[0].AE_Emp_Code || '',
  Created_Date: data[0].AE_Created_Date || '',
  NoOfMonth: data[0].AE_NoOfMonth || '',
  Category: data[0].AE_Category || '',
  No_of_InstallmentPayment: data[0].AE_No_of_InstallmentPayment || '',
  Total_AmountPaid: data[0].Total_AmountPaid || ''
          }
          this.viewData = response.map((item:any) => ({
  emp_name: item.emp_name || '',
  Emp_Code: item.AE_Emp_Code || '',
  Created_Date: item.AE_Created_Date || '',
  NoOfMonth: item.AE_NoOfMonth || '',
  Category: item.AE_Category || '',
  AE_NoOfMonth: item.AE_NoOfMonth || '',
  No_of_InstallmentPayment: item.AE_No_of_InstallmentPayment || '',
  Pending_Due:
    Number(item.Total_NoOfMonth || 0) -
    Number(item.NoOfMonth || 0),
  AE_Amount: item.AE_Amount || ''
}));
          console.log('View Data:', this.viewData, 'Response:', response);
          this.viewDialogVisible = true;
        } else {
          this.toastr.warning('No data found', 'Warning');
        }
      },
      error => {
        this.toastr.error('Error fetching details', 'Error');
        console.error(error);
      }
    );
  }

  Advance_Details_Rows = [];
  get_Advance_Details() {
   this.Advance_Details_Rows=[];
    this.appservice.get("Api/Payroll/get_Advance_Details?Emp_Code=" + this.add.Emp_Code).subscribe((res: any) => {
      this.Advance_Details_Rows = JSON.parse(res).record;
    });
  }




  public Employee_Details_Rows = [];
  get_Employee_Details() {
    this.Employee_Details_Rows = [];
    this.appservice.get("Api/Master/get_Employee_Detailsbyid?branch=" + this.appservice.branch_id).subscribe((res: any) => {
      this.Employee_Details_Rows = JSON.parse(res).record;
    });
  }


  public Employee_Name_Data: any = {};
  get_Employee_Name() {
    this.appservice.getc("Api/Payroll/get_Employee_Name").subscribe((res: any) => {
      this.Employee_Name_Data = JSON.parse(res).record[0];
    });
  }

  // View Modal Properties
  viewDialogVisible: boolean = false;
  viewData: any = {
    Emp_Code: '',
    Created_Date: '',
    NoOfMonth: '',
    Category: '',
    No_of_InstallmentPayment: ''
  };

  public btndisable: boolean = false;
  Valid;
  clear() {
    this.add.ID = '0';
    this.add.Amount = '';
    this.add.Remark = '';
    this.add.Date = this.appservice.T_Date;
    this.add.Category = '';
    this.add.NoOfMonth='';

  }
  addData(f) {

    this.add.Company = this.appservice.Company;
    this.add.Company_ID = this.appservice.Company;
    this.add.Created_by = this.appservice.CREATED_BY;
    this.add.Table_Name = "Advance_Entry";
    this.add.Completed_Status='Pending';
    if (f.invalid === false) {
      this.btndisable = true;
      this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });

      this.http.post(this.appservice.Server_URL + 'api/Payroll/Post_Advance_Entry', this.add, { headers: this.appservice.headers })
        .subscribe(
          (val: string) => {
            this.btndisable = false;


            if (val == "True") {
              this.toastr.success("Details Salved Success", 'Msg');
              this.get_Advance_Details();
              if (this.appservice.isEdit) {
                this.appservice.back();

              }
              else {
                this.appservice.isEdit = false;

                f.submitted = false;
                this.clear();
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
  }
  ngOnInit(): void {
  }

}
