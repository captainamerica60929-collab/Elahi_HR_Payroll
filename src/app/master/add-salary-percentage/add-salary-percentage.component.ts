import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-add-salary-percentage',
  templateUrl: './add-salary-percentage.component.html',
  styleUrls: ['./add-salary-percentage.component.scss']
})
export class AddSalaryPercentageComponent implements OnInit {

 
  add: any = {};
  public btndisable: boolean = false;
   constructor(public appservice: AppService, private toastr: ToastrService, private http: HttpClient) {


    if (this.appservice.isEdit) {
      this.add =this.appservice.Edit_Row;
      this.add.ID = this.appservice.Edit_Row.SP_ID;

    }
    else {
      this.clear();
      this.add.ID = "0";
      // this.add.sh_shift_status="Active";

    }


  }
  tab = 1;
  load_tab(data) {
    if (this.add == 0) {
      this.tab = 1;
    }
    else {
      this.tab = data;
    }

  }
  clear() {

    this.appservice.get_fields_of('Salary_Percentage').forEach((activity) => {
      if (activity.Default_Value == "T_Date") {
        this.add[activity.Field] = this.appservice.T_Date;
      }
      else {
        this.add[activity.Field] = activity.Default_Value;
      }
    });
  }
  Valid;

  addData(f) {




    this.Valid = true;
    this.appservice.get_fields_of('Salary_Percentage').filter(e => String(e.Validate).toLocaleLowerCase() == "true").forEach((data) => {

      if (this.add[data.Field] == "") {
        this.Valid = false;
        return;
      }

    });

    this.add.Company = this.appservice.Company;
    this.add.Company_ID = this.appservice.Company;
    this.add.Created_by = this.appservice.CREATED_BY;
    this.add.Table_Name = "Salary_Percentage";
    this.add.ColumnPerfix = "sp_";

    if (this.Valid) {
      this.btndisable = true;

      this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });

      this.http.post(this.appservice.Server_URL + 'api/Master/Post_Salary_Percentage', this.add, { headers: this.appservice.headers })
        .subscribe(

          (val: string) => {
            this.btndisable = false;
            

            if (val == "True") {
              this.toastr.success("Details Salved Success", 'Msg');
              this.appservice.isEdit = false;
              this.appservice.get_Salary_Percentage();
              this.appservice.back();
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
