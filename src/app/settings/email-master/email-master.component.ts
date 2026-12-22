import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';
import { ConfirmationService } from 'primeng/api';

@Component({
    selector: 'app-email-master',
    templateUrl: './email-master.component.html',
    styleUrls: ['./email-master.component.scss']
})
export class EmailMasterComponent implements OnInit {

    add: any = {};
    public btndisable: boolean = false;
    public Email_Master_Rows = [];

    constructor(public confirmationService: ConfirmationService, public appservice: AppService, private toastr: ToastrService, private http: HttpClient) {
        this.clear();
        this.get_mail_Details();
    }

    ngOnInit(): void {
    }

    clear() {
        this.add = {
            em_id: 0,
            em_mailid: '',
            em_password: '',
            em_branch: this.appservice.branch_id
        };
    }

    onEdit(item) {
        this.appservice.isEdit = true;
        this.add = { ...item };
    }

    onDelete(item) {
        this.confirmationService.confirm({
            message: 'Are you sure that you want to delete press Yes?',
            accept: () => {
                this.Delete(item);
            }
        });
    }

    Delete(item) {
        this.appservice.get("Api/Master/delete_email_Master?ID=" + item.em_id + "&UserName=" + this.appservice.CREATED_BY + "&Status=D").subscribe((res: any) => {
            this.toastr.success("Deleted Successfully", 'Msg');
            this.get_mail_Details();
        });
    }

    addData(f) {
        if (!this.add.em_mailid || !this.add.em_password) {
            this.toastr.error("Please fill all required fields", "Error");
            return;
        }

        this.btndisable = true;
        this.add.Company = this.appservice.Company;
        this.add.em_created_by = this.appservice.CREATED_BY;
        this.add.em_branch = this.appservice.branch_id;
        this.add.Table_Name = "email_master";
        this.add.ID = this.add.em_id;
        this.add.em_status = "A";
        this.add.ColumnPerfix = "em_";
        const endpoint = this.add.em_id === 0 ? 'api/Master/Post_Data' : 'api/Master/Post_Data';

        this.http.post(this.appservice.Server_URL + endpoint, this.add, { headers: this.appservice.headers })
            .subscribe(
                (val: string) => {
                    this.btndisable = false;
                    if (val == "True") {
                        this.toastr.success("Details Saved Success", 'Msg');
                        this.appservice.isEdit = false;
                        this.clear();
                        this.get_mail_Details();
                    }
                    else {
                        this.toastr.error(val, "Error", { timeOut: 3000 });
                    }
                },
                response => {
                    this.btndisable = false;
                    this.toastr.error('Error ', response, {
                        timeOut: 3000
                    });
                });
    }

    get_mail_Details() {
        this.appservice.isload = true;
        this.Email_Master_Rows = [];
        this.appservice.get("Api/Master/get_mail_Details?branch=" + this.appservice.branch_id).subscribe((res: any) => {
            this.Email_Master_Rows = JSON.parse(res).record;
            this.appservice.isload = false;
        });
    }

}
