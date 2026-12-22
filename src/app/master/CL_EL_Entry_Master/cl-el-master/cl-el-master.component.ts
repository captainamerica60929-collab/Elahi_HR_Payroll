import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AppService } from 'src/app/app.service';
import { ConfirmationService } from 'primeng/api';
import { Router, ActivatedRoute } from '@angular/router';
@Component({
  selector: 'app-cl-el-master',
  templateUrl: './cl-el-master.component.html',
  styleUrls: ['./cl-el-master.component.scss']
})
export class CLELMasterComponent implements OnInit {

  add: any = {};
  public btndisable: boolean = false;
  public HR_Edit: boolean = true;
  public leaveTypeOptions = [
    { label: 'CL', value: 'CL' },
    { label: 'EL', value: 'EL' }
  ];






  constructor(public confirmationService: ConfirmationService, public appservice: AppService,public router: Router, private toastr: ToastrService, private http: HttpClient) {

this.get_Employee_Details();
    if (this.appservice.isEdit) {

      this.add = appservice.Edit_Row;
      this.add.Date = appservice.datefromat(this.appservice.Edit_Row.Date);
 
    }
    else {
      this.clear();
      this.add.ID = "0";
      this.add.Date = appservice.T_Date;

    }
    this.get_Holiday_Details();


  }

  clear() {
this.add.ID="0";
this.add.Leave_Type='';
this.add.No_Of_Days='';
this.add.Date = this.appservice.T_Date;


   
  }
  onEdit(item) {
    this.appservice.isEdit = true;
    this.appservice.Edit_Row = item;
    this.add=this.appservice.Edit_Row;
    this.add.Date = this.appservice.datefromat(this.appservice.Edit_Row.Date);

  }
  navigateto_Excelupload(){
    this.router.navigate(['/master/CL-E-Upload']);
  }
  public Employee_Details_Rows = [];
  get_Employee_Details() {
    this.Employee_Details_Rows = [];
    this.appservice.get("Api/Master/get_Employee_Details1?branch=" + this.appservice.branch_id).subscribe((res: any) => {
      this.Employee_Details_Rows = JSON.parse(res).record;
    });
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
    this.appservice.get("Api/master/delete_Holiday?ID=" + item +"&UserName="+this.appservice.CREATED_BY +"&Status=D").subscribe((res: any) => {
      this.get_Holiday_Details();
    });
  }
  Valid;

  addData(f) {




    this.Valid = true;
    this.appservice.get_fields_of('Holiday_Details').filter(e => String(e.Validate).toLocaleLowerCase() == "true").forEach((data) => {

      if (this.add[data.Field] == "") {
        this.Valid = false;
        return;
      }

    });

    this.add.Company = this.appservice.Company;
    this.add.Company_ID = this.appservice.Company;
    this.add.Created_by = this.appservice.CREATED_BY;
    this.add.Table_Name = "Holiday_Details";


    if (this.Valid) {
      this.btndisable = true;

      this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });

      this.http.post(this.appservice.Server_URL + 'api/Master/Post_Holiday', this.add, { headers: this.appservice.headers })
        .subscribe(

          (val: string) => {
            this.btndisable = false;
            

            if (val == "True") {
              this.toastr.success("Details Salved Success", 'Msg');
              this.appservice.isEdit = false;
              this.get_Holiday_Details();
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
  public Holoday_Details_Rows = [];
  get_Holiday_Details() {

    this.appservice.isload = true;
    this.Holoday_Details_Rows = [];
    this.appservice.get("Api/Master/get_Holiday_Details?Date=" + this.add.Date).subscribe((res: any) => {
      this.Holoday_Details_Rows = JSON.parse(res).record;
      this.appservice.isload = false;

    });

  }
  Print_Holiday_Slip(data) {
    window.open(this.appservice.Server_URL + "report/Print_Holiday_PDF?Date=" + data.Date + "&Company=" + this.appservice.Company+"&Holiday="+data.Holiday);
  }
  ngOnInit(): void {
  }


}
