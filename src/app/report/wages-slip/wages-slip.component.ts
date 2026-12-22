import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-wages-slip',
  templateUrl: './wages-slip.component.html',
  styleUrls: ['./wages-slip.component.scss']
})
export class WagesSlipComponent implements OnInit {

  constructor(private toastr: ToastrService, public appservice: AppService) {
    this.get_Daily_Attedance_Details();
  }
  Daily_Attedance_Details_Rows = [];
  get_Daily_Attedance_Details() {
    this.appservice.isload = true;
    this.appservice.get("Api/Reports/get_Daily_Attedance_Details?Date=" + this.appservice.T_Date + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift).subscribe((res: any) => {
      this.Daily_Attedance_Details_Rows = JSON.parse(res).record;
      this.appservice.isload = false;
    });
  }

  export_excel() {
    window.open(this.appservice.Server_URL + "report/get_Daily_Attedance_Details_Excel?Date=" + this.appservice.T_Date + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift + "&Company=" + this.appservice.Company, "_blank");
  }
  public Daily_Attedance_Details_GF = ['Code', 'Name', 'Outtime', 'Intime', 'Shift', 'Status', 'lateMinCome', 'EarlyMinCome', 'LateGo', 'EarliarGo', 'WorkMin'];
  ngOnInit(): void {
  }

}
