import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-employee-evaluation',
  templateUrl: './employee-evaluation.component.html',
  styleUrls: ['./employee-evaluation.component.scss']
})
export class EmployeeEvaluationComponent implements OnInit {

  constructor(public confirmationService: ConfirmationService, public appservice: AppService, private router: Router, private route: ActivatedRoute) {

    this.appservice.Employee_Details_GF = [...new Set(this.appservice.get_fields_of('Employee_Details').map(item => item.Field))];

    this.get_Evaluation_Details()
  }
  btndisable: boolean = false;

  Evaluation_Entry(data) {
    this.appservice.Edit_Row = data;
    return this.router.navigate(['/transaction/evaluation-entry']);
  }

  Evaluation_Entry_PDF(Data) {
    window.open(this.appservice.Server_URL + "report/Evaluation_Entry_PDF?Emp_Code=" + Data.Code +"&Form_Type=" + Data.Evaluation_Type + "&Date=" + this.appservice.T_Date + "&Company=" + this.appservice.Company, "_blank");
  }

  public Evaluation_Details_Rows = [];
  get_Evaluation_Details() {
    this.appservice.isload = true;
    this.Evaluation_Details_Rows = [];
    this.appservice.get("Api/Master/get_Evaluation_Details?Date=" + this.appservice.T_Date + "&Department=" + this.appservice.S_Department).subscribe((res: any) => {
      this.Evaluation_Details_Rows = JSON.parse(res).record;
      this.appservice.isload = false;
    });
  }

  ngOnInit(): void {
  }

}
