import { Component } from '@angular/core';
import { AppService } from 'src/app/app.service';
import ApexCharts from 'apexcharts'
import { Router, ActivatedRoute } from '@angular/router';


@Component({
  selector: 'app-attedance',
  templateUrl: './attedance.component.html',
  styleUrls: ['./attedance.component.scss']
})
export class AttedanceComponent {
  data_total: number = 0;



  constructor(public appservice: AppService, private router: Router) {

    this.All_Dashboard();
    this.get_Daily_Attedance_Details();
    //this.appservice.S_Type
  }
  public Type: any = [];
  Daily_Attedance_Details_Rows = [];
  get_Daily_Attedance_Details() {
    this.appservice.isload = true;
    this.appservice.get("Api/Reports/get_Daily_Attedance_Details?Date=" + this.appservice.T_Date + "&branch=" + this.appservice.branch_id + "&Department=" + this.appservice.S_Department + "&Shift=" + this.appservice.Shift + "&Type=" + this.appservice.S_Type).subscribe((res: any) => {
      this.Daily_Attedance_Details_Rows = JSON.parse(res).record;
      this.appservice.isload = false;
    });
  }
  All_Dashboard() {
    this.get_day_Summary();
    this.get_Dept_Summary();
    this.get_Status_Summary();
    this.get_New_Emp_Summary();
    this.appservice.get_branch_Master();
    this.get_Daily_Attedance_Details();
  }

  categories = {
    title: 'Category Data',
    category: ['Category 1', 'Category 2', 'Category 3'],
    metric1: [10, 20, 30],
    metric2: [15, 25, 35],
  };


  data: any = {};
  get_day_Summary() {

    this.data = {}
    this.appservice.get("Api/Payroll/get_Day_Summary?Date=" + this.appservice.T_Date + "&branch=" + this.appservice.branch_id + "&Type=" + this.appservice.S_Type).subscribe((res: any) => {
      this.data = JSON.parse(res).record[0];

    });
  }
  public OverTime_Details: any = [];
  get_Dept_OTSummary() {

    this.OverTime_Details = [];
    this.appservice.get("Api/Payroll/get_Dept_OT_Summary?Date=" + this.appservice.T_Date + "&branch=" + this.appservice.branch_id + "&Type=" + this.appservice.S_Type).subscribe((res: any) => {
      this.OverTime_Details = JSON.parse(res).record;

    });
  }
  Dept_Rows = [];
  get_Dept_Summary() {

    this.Dept_Rows = [];
    this.appservice.get("Api/Payroll/get_Dept_Summary?Date=" + this.appservice.T_Date + "&branch=" + this.appservice.branch_id + "&Type=" + this.appservice.S_Type).subscribe((res: any) => {
      this.Dept_Rows = JSON.parse(res).record;

    });
  }
  New_Emp_Rows = [];
  New_Emp_Rows_Count = 0;

  get_New_Emp_Summary() {

    this.New_Emp_Rows = [];
    this.appservice.get("Api/Payroll/get_DB_New_Emp?Date=" + this.appservice.T_Date + "&Type=" + this.appservice.S_Type).subscribe((res: any) => {
      this.New_Emp_Rows = JSON.parse(res).record;
      try {
        this.New_Emp_Rows_Count = this.New_Emp_Rows.length;
      } catch { }
    });
  }
  Veiw_Emp_Attendance(data) {
    this.appservice.DB_Emp_Attendance = data;
    return this.router.navigate(['dashboard/employee-attendance']);

  }




  setrevenuevalue(s) {

  }

  toggleActivity() { }

  public Current_Tab = "Deue";
  Status_Rows = [];
  C_Status = [];
  C_Nos = [];
  public Status_Rows_Count = 0;

  get_Status_Summary() {
    var x = 0;

    this.appservice.get("Api/Payroll/get_Status_Summary?Date=" + this.appservice.T_Date + "&branch=" + this.appservice.branch_id + "&Type=" + this.appservice.S_Type).subscribe((res: any) => {
      if (res != "[]") {
        this.Status_Rows = JSON.parse(res).record;
        try {
          this.Status_Rows_Count = this.Status_Rows.length;

        } catch { }

        x = 0;
        for (var i = 0; i < this.Status_Rows.length; i++) {
          this.C_Status[i] = this.Status_Rows[i]["Status"] + " [" + this.Status_Rows[i]["Nos"] + "]";
          this.C_Nos[i] = parseInt(this.Status_Rows[i]["Nos"]);


        }




        const options = {
          chart: {
            width: '100%',


            type: 'pie',
            events: {
              legendClick: function (chartContext, seriesIndex, config) {

                this.get_data("Deu", seriesIndex)


                // The last parameter config contains additional information like `seriesIndex` and `dataPointIndex` for cartesian charts
              }
            }

          },
          labels: this.C_Status,
          series: this.C_Nos,

          responsive: [{
            breakpoint: 480,
            options: {
              chart: {
                width: '100%'
              },
              legend: {
                position: 'bottom'
              }
            }
          }],
          legend: {
            show: true,
            showForSingleSeries: false,
            showForNullSeries: true,
            showForZeroSeries: true,
            position: 'bottom',
            horizontalAlign: 'center',
            floating: false,
            fontSize: '14px',
            fontFamily: 'Helvetica, Arial',
            fontWeight: 400,
            formatter: undefined,
            inverseOrder: false,
            width: undefined,
            height: undefined,
          },
          fill: {
            type: "gradient",

          },
        }
        const chart = new ApexCharts(
          document.querySelector("#apex-simple-pie-chart1"),
          options

        );
        chart.render();



      }



    });

  }
}


