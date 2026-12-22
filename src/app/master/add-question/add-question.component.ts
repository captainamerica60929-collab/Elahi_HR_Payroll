import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';
@Component({
  selector: 'app-add-question',
  templateUrl: './add-question.component.html',
  styleUrls: ['./add-question.component.scss']
})
export class AddQuestionComponent implements OnInit {
  public add: any = {};
  public btndisable: boolean = false;
  public btn: boolean = false;
  constructor(public appservice: AppService, private toastr: ToastrService, private http: HttpClient) {
    this.add.Question_Status = 'Active';
    if (this.appservice.isEdit) {
      this.add = appservice.Edit_Row;
      if (this.add.Answer == this.add.Option1) {
        this.add.Select_Answer = "add.Option1";
      }
      if (this.add.Answer == this.add.Option2) {
        this.add.Select_Answer = "add.Option2";
      }
      if (this.add.Answer == this.add.Option3) {
        this.add.Select_Answer = "add.Option3";
      }
      if (this.add.Answer == this.add.Option4) {
        this.add.Select_Answer = "add.Option4";
      }
    }
    else {
      this.Clear();
      this.add.ID = "0";
    }
  }
  get_Answer() {
    if ("add.Option1" == this.add.Select_Answer) {
      this.add.Answer = this.add.Option1;
    }
    if ("add.Option2" == this.add.Select_Answer) {
      this.add.Answer = this.add.Option2;
    }
    if ("add.Option3" == this.add.Select_Answer) {
      this.add.Answer = this.add.Option3;
    }
    if ("add.Option4" == this.add.Select_Answer) {
      this.add.Answer = this.add.Option4;
    }
  }
  Clear() {
    this.get_Question_No();
    this.add.Answer_Type = "";
    this.add.Answer = "";
    this.add.Question_Name = "";
    this.add.Option1 = "";
    this.add.Option2 = "";
    this.add.Option3 = "";
    this.add.Option4 = "";
    this.add.Select_Answer = "";
    this.add.Form_Name = "";
  }

  get_Data() {

    if (this.add.Answer_Type == 'Yes / No') {
      this.btn = true;
      this.add.Option1 = 'Yes'
      this.add.Option2 = 'No'
      alert(this.add.Option2)
    }
    else {
      this.add.Option1 = '';
      this.add.Option2 = '';
      this.btn = false;
    }

    if (this.add.Answer_Type == 'OK / Not OK') {
      this.btn = true;
      this.add.Option1 = 'OK'
      this.add.Option2 = 'Not OK'
    }
    else {
      this.add.Option1 = ''
      this.add.Option2 = ''
      this.btn = false;
    }
  }

  addData(f) {
    this.add.Company = this.appservice.Company;
    this.add.Company_ID = this.appservice.Company;
    this.add.Created_by = this.appservice.CREATED_BY;
    this.add.Table_Name = "Question_Master";
    if (f.invalid === false) {
      this.btndisable = true;
      this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });
      this.http.post(this.appservice.Server_URL + 'api/Master/Post_Question_Master', this.add, { headers: this.appservice.headers })
        .subscribe(
          (val: string) => {
            this.btndisable = false;
            if (val == "True") {
              this.toastr.success("Details Salved Success", 'Msg');
              if (this.appservice.isEdit) {
                this.appservice.back();
              }
              else {
                this.appservice.isEdit = false;
                f.submitted = false;
                this.Clear();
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
  get_Question_No() {
    this.appservice.getc("Api/Master/get_Question_No").subscribe((res: any) => {
      this.add.Q_No = res;
    });
  }
  ngOnInit(): void {
  }
}
