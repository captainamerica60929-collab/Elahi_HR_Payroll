import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
@Component({
  selector: 'app-employee-details',
  templateUrl: './employee-details.component.html',
  styleUrls: ['./employee-details.component.scss']
})
export class EmployeeDetailsComponent implements OnInit {

  constructor(public confirmationService: ConfirmationService, public appservice: AppService, private router: Router, private route: ActivatedRoute) {

    this.appservice.Employee_Details_GF = [...new Set(this.appservice.get_fields_of('Employee_Details').map(item => item.Field))];

    appservice.get_Employee_Details()


  }
  btndisable: boolean = false;

  addReset() {
    this.appservice.isadd = "0";
    this.appservice.Edit_Row = {};
    this.appservice.isEdit = false;
    return this.router.navigate(['/master/add-employee']);
  }
  upload() {
    return this.router.navigate(['/utilities/upload-emplyees']);

  }
  addReset1() {


    return this.router.navigate(['/transaction/customer-overview']);
  }

  onEdit(item) {
    this.appservice.isEdit = true;
    this.appservice.Edit_Row = item;
    return this.router.navigate(['/master/add-employee']);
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
    this.appservice.get("Api/master/delete_Employee_Details?ID=" + item).subscribe((res: any) => {
      this.appservice.get_Employee_Details();
    });
  }

  export_excel() {
    window.open(this.appservice.Server_URL + "report/Excel_Employee_Details?Department=" + this.appservice.S_Department + "&Company=" + this.appservice.Company, "_blank");
  }
  ngOnInit(): void {
  }

}
