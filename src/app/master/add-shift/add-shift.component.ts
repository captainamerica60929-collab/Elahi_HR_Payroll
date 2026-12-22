import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-add-shift',
  templateUrl: './add-shift.component.html',
  styleUrls: ['./add-shift.component.scss']
})
export class AddShiftComponent implements OnInit {

  add: any = {};
  public btndisable: boolean = false;
   constructor(public appservice: AppService, private toastr: ToastrService, private http: HttpClient) {


    if (this.appservice.isEdit) {
      this.add =this.appservice.Edit_Row;
      this.add.ID = this.appservice.Edit_Row.sh_id;
      this.add.sh_intime=this.appservice.datetimefromat_(this.appservice.Edit_Row.sh_intime.trim());
      this.add.sh_outtime=this.appservice.datetimefromat_(this.appservice.Edit_Row.sh_outtime.trim());

    }
    else {
      this.clear();
      this.add.ID = "0";
      this.add.sh_shift_status="Active";
      this.add.sh_intime=this.appservice.T_Date_Time;
      this.add.sh_outtime=this.appservice.T_Date_Time;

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

    this.appservice.get_fields_of('Shift_Master').forEach((activity) => {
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
    this.appservice.get_fields_of('Shift_Master').filter(e => String(e.Validate).toLocaleLowerCase() == "true").forEach((data) => {

      if (this.add[data.Field] == "") {
        this.Valid = false;
        return;
      }

    });

    this.add.Company = this.appservice.Company;
    this.add.Company_ID = this.appservice.Company;
    this.add.Created_by = this.appservice.CREATED_BY;
    this.add.Table_Name = "Shift_Master";
    this.add.ColumnPerfix = "sh_";
    this.add.sh_intime = "1990-01-01T"+ this.add.sh_intime;
    this.add.sh_outtime = "1990-01-01T"+ this.add.sh_outtime;

    if (this.Valid) {
      this.btndisable = true;

      this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });

      this.http.post(this.appservice.Server_URL + 'api/Master/Post_Shift_Master', this.add, { headers: this.appservice.headers })
        .subscribe(

          (val: string) => {
            this.btndisable = false;
            

            if (val == "True") {
              this.toastr.success("Details Salved Success", 'Msg');
              this.appservice.isEdit = false;
              this.appservice.get_Shift_Details();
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
