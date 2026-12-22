import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-evaluation-entry',
  templateUrl: './evaluation-entry.component.html',
  styleUrls: ['./evaluation-entry.component.scss']
})
export class EvaluationEntryComponent implements OnInit {

  public add: any = {};
  public btndisable: boolean = false
  constructor(public appservice: AppService, private toastr: ToastrService, private http: HttpClient) {
    this.get_Question_Details();
    if (this.appservice.isEdit) {
      this.add = appservice.Edit_Row;
    }
    else {
      this.add.ID = "0";
    }
  }
  clear() {
    this.add.items.Answer1 = "";
  }
  addData(f) {
    if (this.appservice.Edit_Row.emp_code == "" || this.appservice.Edit_Row.emp_code == undefined) {
      this.toastr.error("Employee Code Shuld Not Empty", 'Msg', { timeOut: 4000 })
    }

    this.add.Company = this.appservice.Company;
    this.add.Company_ID = this.appservice.Company;
    this.add.Created_by = this.appservice.CREATED_BY;
    this.add.Emp_Code = this.appservice.Edit_Row.emp_code;
    this.add.Table_Name = "Evaluation_Entry";
    console.log(this.Question_Details_Rows)
    this.add.items = this.Question_Details_Rows;
    if (f.invalid === false) {
      this.btndisable = true;
      this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });
      this.http.post(this.appservice.Server_URL + 'api/Master/Post_Evaluation_Entry', this.add, { headers: this.appservice.headers })
        .subscribe(
          (val: string) => {
            this.btndisable = false;
            if (this.btndisable == false) {
              this.toastr.success("Details Salved Success", 'Msg');
              this.clear();
              this.appservice.back();
              f.submitted = false;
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

  public Question_Details_Rows = [];
  get_Question_Details() {
    this.appservice.isload = true;
    this.Question_Details_Rows = [];
    this.appservice.getc("Api/Master/get_Question_Details1").subscribe((res: any) => {
      this.Question_Details_Rows = JSON.parse(res).record;
      this.appservice.isload = false;
    });
  }
  ngOnInit(): void {


  }

}
