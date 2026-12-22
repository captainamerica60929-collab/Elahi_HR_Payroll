import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { ConfirmationService } from 'primeng/api';
import { ToastrService } from 'ngx-toastr';
// import { timeout } from 'rxjs';

@Component({
  selector: 'app-employee-upload',
  templateUrl: './employee-upload.component.html',
  styleUrls: ['./employee-upload.component.scss']
})
export class EmployeeUploadComponent implements OnInit {

  public add: any = {};
  btndisable: boolean = false;
  isload: boolean = false;
  public server = "";

  constructor(public confirmationService: ConfirmationService, private toastr: ToastrService, public appservice: AppService, private router: Router, private route: ActivatedRoute) {
    this.get_Upload_Employee_Details();
    this.get_Date();
  }
  scrollHeight: string = '350px';
  isupload: boolean = true
  Error_Row = [];
  Error_Count = 0;
  uploadedFiles: any[] = [];
  onUpload(event) {

    this.appservice.loading = true;
    for (let file of event.files) {
      this.uploadedFiles.push(file);
      this.appservice.getc("Api/Master/get_Excel_Error").subscribe((res: any) => {
        this.appservice.loading = false;
        this.Error_Row = JSON.parse(res).record;
        this.get_Upload_Employee_Details();
        try {
          this.Error_Count = this.Error_Row.length;
        } catch { }
        if (this.Error_Count <= 0) {

          this.get_Upload_Employee_Details();
          this.toastr.success("Upload Success", 'Msg');
        }
      });
    }
  }
  get_Date() {
    this.server = this.appservice.Server_URL + "Api/Master/Upload_Employee_Details?ID=0&Company=" + this.appservice.Company + "&Created_by=" + this.appservice.CREATED_BY;
  }
  public Upload_Employee_Details_rows = [];
  get_Upload_Employee_Details() {
    this.appservice.loading = true;
    this.appservice.get("Api/Master/get_Upload_Employee_Details?Date=" + this.appservice.T_Date).subscribe((res: any) => {
      this.Upload_Employee_Details_rows = JSON.parse(res).record;
      this.appservice.loading = false;
    });
  }
  export_excel() {
    window.open(this.appservice.Server_URL + "report/Upload_Employee_Details?Company=" + this.appservice.Company, "_blank");
  }
  ngOnInit(): void {
    this.appservice.isEdit = false;
  }

}
