import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-shift-master',
  templateUrl: './shift-master.component.html',
  styleUrls: ['./shift-master.component.scss']
})
export class ShiftMasterComponent implements OnInit {

  constructor(public confirmationService: ConfirmationService, public appservice: AppService, private router: Router, private route: ActivatedRoute) {

    this.appservice.Shift_Details_GF = [...new Set(this.appservice.get_fields_of('Shift_Master').map(item => item.Field))];

    appservice.get_Shift_Details()


  }
  btndisable: boolean = false;

  addReset() {
    this.appservice.isadd = "0";
    this.appservice.Edit_Row = {};
    this.appservice.isEdit = false;
    return this.router.navigate(['/master/add-shift']);
  }

  onEdit(item) {
    this.appservice.isEdit = true;
    this.appservice.Edit_Row = item;
    return this.router.navigate(['/master/add-shift']);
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
    this.appservice.get("Api/master/delete_Shift_Master?ID=" + item).subscribe((res: any) => {
      this.appservice.get_Shift_Details();
    });
  }

  export_excel() {
    window.open(this.appservice.Server_URL + "report/Shift_Master?Department=" + this.appservice.S_Department + "&Company=" + this.appservice.Company, "_blank");
  }
  ngOnInit(): void {
  }

}
