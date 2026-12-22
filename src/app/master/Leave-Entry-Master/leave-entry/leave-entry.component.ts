import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { AppService } from 'src/app/app.service';
import { Router, ActivatedRoute } from '@angular/router';
@Component({
  selector: 'app-leave-entry',
  templateUrl: './leave-entry.component.html',
  styleUrls: ['./leave-entry.component.scss']
})
export class LeaveEntryComponent implements OnInit {

  add: any = [];
  Employee_Details_Rows: any[] = [];
  Leave_Balance_Rows: any[] = [];
  btndisable = false;
  formSubmitted = false;
  isEditing = false;
  leaveYearDate: Date = new Date();

  constructor(
    private http: HttpClient,
    private toastr: ToastrService,
    public appservice: AppService,
    public router: Router
  ) {
    this.resetForm();
    this.get_Employee_Details();
    this.get_Leave_Balance_List();
  }
   navigateto_Excelupload(){
    this.router.navigate(['/master/CL-E-Upload']);
  }

  ngOnInit(): void {
  }

  resetForm() {
    this.formSubmitted = false;
    this.isEditing = false;
    this.add = {
      ID: '0',
      EB_id: '0',
      EB_employee_id: '',
      EB_employee_name: '',
      EB_leave_year: '',
      EB_CL_allowed: '',
      EB_CL_used: 0,
      EB_CL_balance: 0,
      EB_EL_allowed: '',
      EB_EL_used: 0,
      EB_EL_balance: 0,
      EB_PH_allowed: '',
      EB_PH_used: 0,
      EB_PH_balance: 0,
      EB_created_date: this.appservice.T_Date,
      EB_branch: this.appservice.branch_id
    };
    this.leaveYearDate = new Date();
  }
// onEmployeeChange(event: any) {
//  console.log("CHANGE FIRED");
//     console.log("Dropdown Event:", event);

//     const empId = event.value;   // selected value from dropdown

//     const selected = this.Employee_Details_Rows.find(
//         x => String(x.value) === String(empId)
//     );

//     console.log("Selected Employee:", selected);

//     if (selected) {
//         this.add.EB_employee_id = selected.value;
//         this.add.EB_employee_name = selected.label;
//     }
// }
  private syncEmployeeSelection() {
    const employeeId = this.add?.EB_employee_id;
    const selected = this.Employee_Details_Rows.find(
      x => String(x.value) === String(employeeId)
    );

    this.add.EB_employee_name = selected ? selected.label : (this.add?.EB_employee_name || '');
  }

  onEmployeeChange() {
    this.syncEmployeeSelection();
  }

  onEdit(rowData: any) {
    this.isEditing = true;

    this.add = { ...rowData };
    this.add.EB_employee_id = rowData.EB_employee_id != null ? String(rowData.EB_employee_id) : '';
    this.add.EB_employee_name = rowData.EB_employee_name || '';

    this.leaveYearDate = this.parseYearValue(rowData.EB_leave_year);

    this.syncEmployeeSelection();

    setTimeout(() => {
      this.add.EB_employee_id = rowData.EB_employee_id != null ? String(rowData.EB_employee_id) : '';
      this.syncEmployeeSelection();
    }, 100);
  }
  onDelete(rowData: any) {
    const id = rowData?.EB_id || rowData?.ID;
    if (!id) {
      return;
    }

    if (!confirm('Are you sure you want to delete this leave balance?')) {
      return;
    }

    this.btndisable = true;
    const endpoints = [
      'Api/Leave/Delete_Employee_Leave_Balance?ID=' + id,
      'Api/Master/Delete_Employee_Leave_Balance?ID=' + id,
      'Api/Payroll/Delete_Employee_Leave_Balance?ID=' + id
    ];

    this.deleteLeaveBalance(endpoints);
  }

  get_Employee_Details() {
    this.Employee_Details_Rows = [];
    this.appservice.get('Api/Master/get_Employee_Detailsbyid?branch=' + this.appservice.branch_id).subscribe((res: any) => {
      const rows = this.parseRows(res);
      this.Employee_Details_Rows = rows.map((item: any) => ({
        label: item.label || item.Name || item.Employee_Name || item.emp_name || item.Emp_Code || item.Code,
        value: item.value || item.Code || item.Emp_ID || item.ID
      }));

      if (this.add?.EB_employee_id) {
        this.syncEmployeeSelection();
      }
    }, () => {
      this.Employee_Details_Rows = [];
    });
  }

  get_Leave_Balance_List() {
    this.Leave_Balance_Rows = [];
    this.appservice.get('Api/master/get_Employee_Leave_Balance?branch=' + this.appservice.branch_id).subscribe((res: any) => {
      this.Leave_Balance_Rows = this.parseRows(res);
    }, () => {
      this.Leave_Balance_Rows = [];
    });
  }

  addData(form: NgForm) {
    this.formSubmitted = true;
    if (!this.add.EB_employee_id || !this.leaveYearDate || form.invalid) {
      this.toastr.warning('Please fill the required fields.', 'Warning');
      return;
    }

    this.btndisable = true;
    const payload = {
      ID: this.add.ID || '0',
      EB_id: this.add.EB_id || this.add.ID || '0',
      EB_employee_id: this.add.EB_employee_id,
      EB_employee_name: this.add.EB_employee_name,
      EB_leave_year: new Date(this.leaveYearDate).getFullYear(),
      EB_CL_allowed: Number(this.add.EB_CL_allowed || 0),
      EB_CL_used: Number(this.add.EB_CL_used || 0),
      EB_CL_balance: Number(this.add.EB_CL_allowed || 0) - Number(this.add.EB_CL_used || 0),
      EB_EL_allowed: Number(this.add.EB_EL_allowed || 0),
      EB_EL_used: Number(this.add.EB_EL_used || 0),
      EB_EL_balance: Number(this.add.EB_EL_allowed || 0) - Number(this.add.EB_EL_used || 0),
      EB_PH_allowed: Number(this.add.EB_PH_allowed || 0),
      EB_PH_used: Number(this.add.EB_PH_used || 0),
      EB_PH_balance: Number(this.add.EB_PH_allowed || 0) - Number(this.add.EB_PH_used || 0),
      EB_created_date: this.appservice.T_Date_Time || this.appservice.T_Date,
      EB_branch: this.appservice.branch_id
    };

    const headers = new HttpHeaders({ 'Content-Type': 'application/json; charset=utf-8' });
    const endpoints = [
      'api/Leave/Post_Employee_Leave_Balance',
      'api/Master/insert_Employee_Leave_Balance',
      'api/Payroll/insert_Employee_Leave_Balance'
    ];

    this.postLeaveBalance(payload, endpoints, headers);
  }

  private postLeaveBalance(payload: any, endpoints: string[], headers: HttpHeaders) {
    const endpoint = endpoints[0];
    this.http.post(this.appservice.Server_URL + endpoint, payload, { headers }).subscribe(
      (val: any) => {
        this.btndisable = false;
        const success = typeof val === 'string'
          ? val.toLowerCase().includes('true')
          : (val && (val.Success || val.success || val.Status || val.status || val.Result || val.result));

        if (success || val === true || val === 'True' || val === 'true') {
          this.toastr.success('Leave balance saved successfully.', 'Success');
          this.get_Leave_Balance_List();
          this.resetForm();
        } else {
          this.toastr.error(typeof val === 'string' ? val : 'Unable to save leave balance.', 'Error');
        }
      },
      () => {
        if (endpoints.length > 1) {
          this.postLeaveBalance(payload, endpoints.slice(1), headers);
        } else {
          this.btndisable = false;
          this.toastr.error('Unable to save leave balance.', 'Error');
        }
      }
    );
  }

  private deleteLeaveBalance(endpoints: string[]) {
    this.appservice.get(endpoints[0]).subscribe(
      () => {
        this.btndisable = false;
        this.toastr.success('Leave balance deleted successfully.', 'Success');
        this.get_Leave_Balance_List();
        this.resetForm();
      },
      () => {
        if (endpoints.length > 1) {
          this.deleteLeaveBalance(endpoints.slice(1));
        } else {
          this.btndisable = false;
          this.toastr.error('Unable to delete leave balance.', 'Error');
        }
      }
    );
  }

  private parseRows(res: any): any[] {
    if (!res) {
      return [];
    }

    if (Array.isArray(res)) {
      return res;
    }

    if (typeof res === 'string') {
      try {
        return this.parseRows(JSON.parse(res));
      } catch {
        return [];
      }
    }

    if (res.record) {
      return this.parseRows(res.record);
    }

    if (res.data) {
      return this.parseRows(res.data);
    }

    return [res];
  }

  private parseYearValue(value: any): Date {
    if (!value) {
      return new Date();
    }

    const year = Number(value);
    return Number.isNaN(year) ? new Date() : new Date(year, 0, 1);
  }

}
