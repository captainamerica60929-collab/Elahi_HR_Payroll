import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-salary-percentage-master',
  templateUrl: './salary-percentage-master.component.html',
  styleUrls: ['./salary-percentage-master.component.scss']
})
export class SalaryPercentageMasterComponent implements OnInit {

  constructor(public confirmationService: ConfirmationService, public appservice: AppService, private router: Router, private route: ActivatedRoute) {

    this.appservice.Salary_Percentage_GF = [...new Set(this.appservice.get_fields_of('Salary_Percentage').map(item => item.Field))];

    appservice.get_Salary_Percentage()


  }
  btndisable: boolean = false;

  addReset() {
    this.appservice.isadd = "0";
    this.appservice.Edit_Row = {};
    this.appservice.isEdit = false;
    return this.router.navigate(['/master/add-salary-percentage']);
  }

  onEdit(item) {
    this.appservice.isEdit = true;
    this.appservice.Edit_Row = item;
    return this.router.navigate(['/master/add-salary-percentage']);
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
    this.appservice.get("Api/master/delete_Salary_Percentage?ID=" + item).subscribe((res: any) => {
      this.appservice.get_Salary_Percentage();
    });
  }

  export_excel() {
    window.open(this.appservice.Server_URL + "report/Salary_Percentage?Department=" + this.appservice.S_Department + "&Company=" + this.appservice.Company, "_blank");
  }
  ngOnInit(): void {
  }
  
}
