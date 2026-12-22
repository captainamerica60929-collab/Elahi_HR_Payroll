import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/app.service';
import { ToastrService } from 'ngx-toastr';
  import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
@Component({
  selector: 'app-add-employee',
  templateUrl: './add-employee.component.html',
  styleUrls: ['./add-employee.component.scss']
})
export class AddEmployeeComponent implements OnInit {

  add: any = {};
  public btndisable: boolean = false;
  public HR_Edit: boolean = true;






  constructor(public appservice: AppService, private toastr: ToastrService, private http: HttpClient) {
console.log("CONSTRUCTOR WORKING", this.appservice.get_pos_field('PersonalData','EL'));
console.log("CONSTRUCTOR WORKING", this.appservice.get_ref('Gender'));
    if (this.appservice.isEdit) {
      this.add =this.appservice.Edit_Row;
      this.add.ID = this.appservice.Edit_Row.emp_id;
      this.add.emp_doj = appservice.datefromat(this.appservice.Edit_Row.emp_doj);
      this.add.PD_DateOfBirth = appservice.datefromat(this.appservice.Edit_Row.emp_dob);
      this.add.emp_dob = appservice.datefromat(this.appservice.Edit_Row.emp_dob);
      this.add.emp_relived_date = appservice.datefromat(this.appservice.Edit_Row.emp_relived_date);
      this.add.PD_Emp_Code = this.appservice.Edit_Row.emp_code;
      this.add.PD_BloodGroup = this.appservice.Edit_Row.emp_blood_group;
      this.add.PD_Name = this.appservice.Edit_Row.emp_name;
      this.add.PD_ID = this.appservice.Edit_Row.PD_ID;
      this.appservice.get("Api/Master/Get_Emp_Image?ID=" + this.add.emp_mc_code).subscribe((res: any) => {
this.imagePreview = "data:image/jpeg;base64," + res;
this.add.PD_Image = res;
      });
      
      if((appservice.U_Rights=='hr') || (appservice.U_Rights=='admin'))
      {
      this.HR_Edit=true;
      }else
      {
        this.HR_Edit=false;

      }

    }
    else {
      this.clear();
      this.add.ID = "0";
      this.add.emp_status="Active";
      this.add.emp_relived_date=this.appservice.T_Date;

      this.HR_Edit=true;

    }

    this.appservice.get_Shift_Details();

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
  imagePreview: any = '';

onFileSelected(event: any) {

  const file = event.target.files[0];

  if (file) {

    const reader = new FileReader();

    reader.readAsDataURL(file);

    reader.onload = () => {

      // Full Base64 String
      this.imagePreview = reader.result;

      // Store base64 in object
      this.add.PD_Image = reader.result?.toString().split(',')[1];

      console.log(this.add.PD_Image);

    };

  }

}
onChange(){
  this.add.PD_Emp_Code = this.add.emp_mc_code;
}
Save_Personal_Details() {
this.add.PD_ID = this.appservice.Edit_Row.PD_ID;
this.add.PD_Emp_Code = this.appservice.Edit_Row.emp_mc_code;
  this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });

  this.http.post(this.appservice.Server_URL + 'api/Master/insert_PersonalData', this.add, { headers: this.appservice.headers })
    .subscribe(

      (val: string) => {

        if (val == "True") {
          this.toastr.success("Details Saved Success", 'Msg');
          this.appservice.isEdit = false;
          this.appservice.get_Employee_Details();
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
  clear() {

    this.appservice.get_fields_of('Employee_Details').forEach((activity) => {
      if (activity.Default_Value == "T_Date") {
        this.add[activity.Field] = this.appservice.T_Date;
      }
      else {
        this.add[activity.Field] = activity.Default_Value;
      }
    });
  }
  Valid;
  get_Ph_No(ID, name) {

    try {
      this.appservice.Selected_Customer = this.appservice.Employee_Details_Rows.filter(e => e.ID == ID)[0];

      this.add.Approver = this.appservice.Selected_Customer.label;
      this.add.Approver_ID = this.appservice.Selected_Customer.ID;

    } catch {

      this.add.Approver_ID = "0";
    }
  }

  addData(f) {




    this.Valid = true;
    this.appservice.get_fields_of('Employee_Details').filter(e => String(e.Validate).toLocaleLowerCase() == "true").forEach((data) => {

      if (this.add[data.Field] == "") {
        this.Valid = false;
        return;
      }

    });
    this.add.emp_code=this.add.emp_code; 
    this.add.Company = this.appservice.Company;
    this.add.Company_ID = this.appservice.Company;
    this.add.Created_by = this.appservice.CREATED_BY;
    this.add.Table_Name = "Employee_Details";
    this.add.ColumnPerfix = "emp_";
this.add.emp_branch=this.appservice.branch_id;
//this.add.emp_basic=this.add.emp_gross_salary ;
    if (this.Valid) {
      this.btndisable = true;

      this.appservice.headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });

      this.http.post(this.appservice.Server_URL + 'api/Master/Post_Employee', this.add, { headers: this.appservice.headers })
        .subscribe(

          (val: string) => {
            this.btndisable = false;
            

            if (val == "True") {
              this.Save_Personal_Details()
              //this.toastr.success("Details Saved Success", 'Msg');
              //this.appservice.isEdit = false;
             // this.appservice.get_Employee_Details();
             // this.appservice.back();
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
  public Fixed_Salary_Row;
  testLog() {
  console.log("WORKING");
}
  GetCalculate_salaryDetails(data, field) {
  console.log("FIELD:", field, "VALUE:", data);

  setTimeout(() => {

    // ✅ Handle % input for PF (safe version)
    if (field === "emp_pf") {
      let value = data?.toString() || "";

      if (value.includes("%")) {
        let percentageValue = parseFloat(value);
        this.add.emp_pf = (percentageValue / 100) * Number(this.add.emp_fixed_salary || 0);
        console.log(`Calculated PF from ${percentageValue}%:`, this.add.emp_pf);
      }
    }

    // ✅ Earnings
    let fixed = Number(this.add.emp_fixed_salary) || 0;
    let basic = Number(this.add.emp_basic) || 0;
    let da = Number(this.add.emp_da) || 0;
    let hra = Number(this.add.emp_hra) || 0;
    let medical = Number(this.add.emp_medical) || 0;
    let conveyance = Number(this.add.emp_conveyance) || 0;
    let month_allow = Number(this.add.emp_month_allow) || 0;

    // ✅ NEW earnings
    let consolidate = Number(this.add.emp_consolidate) || 0;
    let oti = Number(this.add.emp_OTI) || 0;
    let special_allowance = Number(this.add.emp_Special_Allovence) || 0;
    let lta = Number(this.add.emp_LTA) || 0;

    // ✅ Deductions
    let pf = Number(this.add.emp_pf) || 0;
    let esi = Number(this.add.emp_esi) || 0;
    let f_deduct = Number(this.add.emp_f_deduct) || 0;

    // ✅ NEW deductions
    let deducted = Number(this.add.emp_Deducted) || 0;
    let general_advance = Number(this.add.emp_General_Advance) || 0;
    let labour_welfare = Number(this.add.emp_Laber_Wellfare) || 0;
    let professional_tax = Number(this.add.emp_Professional_Tax) || 0;
    let loans = Number(this.add.emp_Loans) || 0;

    // ✅ Total Earnings
    let total_earnings =
      //fixed +
      basic +
      da +
      hra +
      medical +
      conveyance +
      month_allow +
      consolidate +
      oti +
      special_allowance +
      lta;

    // ✅ Total Deductions
    let total_deductions =
      pf +
      esi +
      f_deduct +
      deducted +
      general_advance +
      labour_welfare +
      professional_tax +
      loans;

    // ✅ Final Gross Salary
    let gross_salary = total_earnings - total_deductions;

    this.add.emp_gross_salary = gross_salary;

    console.log("✅ Earnings:", total_earnings);
    console.log("❌ Deductions:", total_deductions);
    console.log("💰 Gross Salary:", gross_salary);

  });
}
  
  get_Cal_HR_Details(data)
  {
    this.Fixed_Salary_Row;
    this.appservice.get("Api/Payroll/get_Calculate_HR_Details?Fixed_Salary="+data+"&Category="+this.add.emp_category).subscribe((res: any) => {
      this.Fixed_Salary_Row = JSON.parse(res).record[0];
      this.add.emp_basic=this.Fixed_Salary_Row.BasicSalary;
      this.add.emp_da=this.Fixed_Salary_Row.DA;
      this.add.emp_hra=this.Fixed_Salary_Row.HRA;
      this.add.emp_gross_salary=this.Fixed_Salary_Row.GrossSalary;
      this.add.emp_pf=this.Fixed_Salary_Row.PFDeduction;
      this.add.emp_esi=this.Fixed_Salary_Row.ESIDeduction;
      this.add.emp_f_deduct=this.Fixed_Salary_Row.FoodDeduction;
      this.add.emp_medical=this.Fixed_Salary_Row.Medical_Amount;
      this.add.emp_conveyance=this.Fixed_Salary_Row.Conveyance_Amount;
      this.add.emp_month_allow=this.Fixed_Salary_Row.Special_Amount;
this.add.emp_consolidate = this.Fixed_Salary_Row.Consolidate;
  this.add.emp_OTI = this.Fixed_Salary_Row.OTI;
  this.add.emp_Special_Allovence = this.Fixed_Salary_Row.SpecialAllowance;
  this.add.emp_LTA = this.Fixed_Salary_Row.LTA;

  this.add.emp_Deducted = this.Fixed_Salary_Row.Deducted;
  this.add.emp_General_Advance = this.Fixed_Salary_Row.GeneralAdvance;
  this.add.emp_Laber_Wellfare = this.Fixed_Salary_Row.LaberWellfare; // ⚠️ matches SQL typo
  this.add.emp_Professional_Tax = this.Fixed_Salary_Row.ProfessionalTax;
  this.add.emp_Loans = this.Fixed_Salary_Row.Loans;
      });
  }
  ngOnInit(): void {
  }

}
