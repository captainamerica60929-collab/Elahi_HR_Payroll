import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-question-details',
  templateUrl: './question-details.component.html',
  styleUrls: ['./question-details.component.scss']
})
export class QuestionDetailsComponent implements OnInit {

  public add: any = {};
  constructor(public confirmationService: ConfirmationService, public appservice: AppService, private router: Router, private route: ActivatedRoute) {
    this.get_Question_Details();
  }
  addReset() {
    this.appservice.isadd = "0";
    this.appservice.Edit_Row = {};
    this.appservice.isEdit = false;
    return this.router.navigate(['master/add-question']);
  }
  onEdit(item) {
    this.appservice.isEdit = true;
    this.appservice.Edit_Row = item;
    return this.router.navigate(['master/add-question']);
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
    this.appservice.get("Api/master/delete_Question_Details?ID=" + item).subscribe((res: any) => {
      this.get_Question_Details();
    });
  }
  Question_Details_Export = [
    { Field: 'Q_No', Name: 'Q No', Align: '' },
    { Field: 'Form_Name', Name: 'Form Name', Align: '' },
    { Field: 'Question_Name', Name: 'Question Name', Align: '' },
    { Field: 'Option1', Name: 'Option1', Align: '' },
    { Field: 'Option2', Name: 'Option2', Align: '' },
    { Field: 'Option3', Name: 'Option3', Align: '' },
    { Field: 'Option4', Name: 'Option4', Align: '' },
    { Field: 'Answer_Type', Name: 'Answer Type', Align: '' },
    { Field: 'Answer', Name: 'Answer', Align: '' },
    { Field: 'Question_Status', Name: 'Question Status', Align: '' },
  ];

  Question_Details_GF = ['Q_No', 'Form_Name', 'Question_Name', 'Answer_Type', 'Answer', 'Question_Status'];

  export_excel() {
    this.appservice.Excel_Data.Header = this.Question_Details_Export;
    this.appservice.Excel_Data.items = this.Question_Details_Rows;
    this.appservice.Excel_Data.Report_Name = "Question Details";
    this.appservice.export_excel();
  }
  export_pdf() {
    this.appservice.Excel_Data.Header = this.Question_Details_Export;
    this.appservice.Excel_Data.items = this.Question_Details_Rows;
    this.appservice.Excel_Data.Report_Name = "Question Details";
    this.appservice.export_pdf();
  }

  public Question_Details_Rows = [];
  get_Question_Details() {
    this.appservice.isload = true;
    this.Question_Details_Rows = [];
    this.appservice.get("Api/Master/get_Question_Details?Form_Name=" + this.appservice.Form_Name + "&Question_Status=" + this.appservice.Question_Status).subscribe((res: any) => {
      this.Question_Details_Rows = JSON.parse(res).record;
      this.appservice.isload = false;
    });
  }
  ngOnInit(): void {
  }

}
