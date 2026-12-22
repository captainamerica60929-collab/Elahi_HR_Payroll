using CrystalDecisions.Shared.Json;
using DocumentFormat.OpenXml.Bibliography;
using Newtonsoft.Json.Linq;
using System;
using System.Data;
using System.Data.SqlClient;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Web.Http;

namespace Genuine_API.Controllers
{
    public class ReportsController : ApiController
    {

        public string isnull(dynamic data, string d1)
        {

            if (string.IsNullOrEmpty(Convert.ToString(data)))
            {
                return d1;
            }
            else
            {
                return data;
            }
        }


        [HttpGet]
        public string get_Daily_Attedance_Details(string Date, string branch, string Department,string Shift, string Company, string Type )
        {
            string targetDate = DateTime.Parse(Date).ToString("yyyy-MM-dd");
            string condi = "";
            if (branch != "0")
            {
                condi += " and e.emp_branch='" + branch + "'";
            }
            if (!string.IsNullOrEmpty(Type) && Type != "0" && Type.ToLower() != "all")
            {
                condi += " and e.emp_type='" + Type + "'";
            }

            condi += " order by convert(int,e.emp_code) asc";
            string q = " DECLARE @TargetDate DATE = '" + targetDate + "'; " +
                " DECLARE @NextDate DATE = DATEADD(DAY, 1, @TargetDate); " +
                " ;WITH DailySummary AS ( " +
                "   SELECT am_empid, " +
                "     MAX(CASE WHEN am_status = 'P' THEN 1 ELSE 0 END) AS HasP, " +
                "     MAX(CASE WHEN am_leave_type = 0.5 THEN 1 ELSE 0 END) AS HasHalfLeave " +
                "   FROM Attendance_Master WITH (NOLOCK) " +
                "   WHERE am_date >= @TargetDate AND am_date < @NextDate AND ISNULL(am_active_status, 'A') = 'A' " +
                "   GROUP BY am_empid " +
                " ), RankedAM AS ( " +
                "   SELECT am.*, ROW_NUMBER() OVER (PARTITION BY am.am_empid ORDER BY CASE WHEN am.am_status = 'P' THEN 0 ELSE 1 END, am.am_id DESC) AS rn " +
                "   FROM Attendance_Master am WITH (NOLOCK) " +
                "   WHERE am.am_date >= @TargetDate AND am.am_date < @NextDate AND ISNULL(am.am_active_status, 'A') = 'A' " +
                " ) " +
                " SELECT e.emp_code as Code,e.emp_name as Name,e.emp_designation as Designation,e.emp_department as Department, " +
                " e.Emp_Code as Emp_Code,isnull(am.am_intime,'0') as Intime,isnull(am.am_outtime,'0') as Outtime,am.am_punches as Punches,isnull(right('0'+ cast( cast((am.am_work_min/60) as int) as varchar(44)),2)+ ':'+ " +
                " right('0'+ cast(cast(am.am_work_min as int)-(cast((am.am_work_min/60) as int)*60) as varchar(44)),2),'00:00') " +
                " as WorkMin, " +
                " case when ds.HasP = 1 and ds.HasHalfLeave = 1 then 'HF/P' " +
                "      when DATENAME(weekday, @TargetDate) = 'Sunday' and am.am_status is NULL then 'W' " +
                "      else isnull(am.am_status,'A') end as Status " +
                " FROM Employee_Details e WITH (NOLOCK) " +
                " LEFT JOIN RankedAM am ON am.am_empid=e.emp_id AND am.rn=1 " +
                " LEFT JOIN DailySummary ds ON ds.am_empid=e.emp_id " +
                " WHERE e.emp_status='Active' " + condi;
            DataTable dt = GITAPI.dbFunctions.getTable(q);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }

        [HttpGet]
        public string Get_OT_and_LatePunch_Details(string Fromdate,string Todate, string branch, string Department,string EMP, string Company)
        {
            //DateTime firstday = DateTime.Parse(Date); // Example date
            //firstday = new DateTime(firstday.Year, firstday.Month, 1);
            DateTime from = DateTime.Parse(Fromdate);

            string From = from.ToString("yyyy-MM-dd");
            DateTime to = DateTime.Parse(Todate);

            //DateTime lastDay = DateTime.Parse(To); // Example date
           // DateTime lastDay = firstday.AddMonths(1).AddDays(-1);

            string To = to.ToString("yyyy-MM-dd");
            string condi = "";
            if (!string.IsNullOrEmpty(EMP) && EMP != "0")
            {
                condi += " and  e.emp_code='" + EMP + "'";
            }
            if(branch!="0")
            {
                condi += " and emp_branch='" + branch + "'";
            }
            if (!string.IsNullOrEmpty(EMP) && EMP != "0")
            {

            }
            else
            {
                EMP = "";
            }
            DataTable overalldetails = GITAPI.dbFunctions.getTable("Get_Total_OT_hours '" + DateTime.Parse(From).ToString("yyyyMMdd") + "','" + DateTime.Parse(To).ToString("yyyyMMdd") + "','" + EMP + "'");
            condi += " order by Date1,convert(int,emp_code) asc";
            string fromSql = DateTime.Parse(From).ToString("yyyy-MM-dd");
            string toSql = DateTime.Parse(To).ToString("yyyy-MM-dd");
            string q = " DECLARE @FromDate DATE = '" + fromSql + "', @ToDate DATE = '" + toSql + "'; " +
                " DECLARE @ToNext DATE = DATEADD(DAY, 1, @ToDate); " +
                " ;WITH DailySummary AS ( " +
                "   SELECT am_empid, CAST(am_date AS DATE) AS am_dt, " +
                "     MAX(CASE WHEN am_status = 'P' THEN 1 ELSE 0 END) AS HasP, " +
                "     MAX(CASE WHEN am_leave_type = 0.5 THEN 1 ELSE 0 END) AS HasHalfLeave " +
                "   FROM Attendance_Master WITH (NOLOCK) " +
                "   WHERE am_date >= @FromDate AND am_date < @ToNext AND ISNULL(am_active_status, 'A') = 'A' " +
                "   GROUP BY am_empid, CAST(am_date AS DATE) " +
                " ), RankedAM AS ( " +
                "   SELECT am.*, CAST(am.am_date AS DATE) AS am_dt, " +
                "     ROW_NUMBER() OVER (PARTITION BY am.am_empid, CAST(am.am_date AS DATE) ORDER BY CASE WHEN am.am_status = 'P' THEN 0 ELSE 1 END, am.am_id DESC) AS rn " +
                "   FROM Attendance_Master am WITH (NOLOCK) " +
                "   WHERE am.am_date >= @FromDate AND am.am_date < @ToNext AND ISNULL(am.am_active_status, 'A') = 'A' " +
                " ) " +
                " SELECT emp_code as Code,emp_name as Name,emp_designation as Designation,COALESCE(sm.sh_shift, SMD.sh_shift) as sh_shift,COALESCE(sm.sh_intime, SMD.sh_intime) as Shift_In_Time,am.am_intime,am.am_outtime,emp_department as Department,FORMAT(Date1, 'dd/MM/yyyy') AS Date, " +
                " Emp_Code as Emp_Code,isnull(am_intime,'0') as Intime,isnull(am_outtime,'0') as Outtime,am_punches as Punches,isnull(right('0'+ cast( cast((am_work_min/60) as int) as varchar(44)),2)+ ':'+  " +
                "right('0'+ cast(cast(am_work_min as int)-(cast((am_work_min/60) as int)*60) as varchar(44)),2),'00:00')  as WorkMin,"+
                " LateCalc.Late_Minutes AS Late_Minutes, " +
                " RIGHT('00' + CAST(LateCalc.Late_Minutes / 60 AS VARCHAR(5)), 2) + ':' + RIGHT('00' + CAST(LateCalc.Late_Minutes % 60 AS VARCHAR(2)), 2) AS Late_Time, " +
                
                " case when ds.HasP = 1 and ds.HasHalfLeave = 1 then 'HF/P' " +
                "      when DATENAME(weekday, d.Date1) = 'Sunday' and am_status is NULL  then 'WOFF' " +
                "      else isnull(am.am_status,'A') end as Status ," +
                "'" + (overalldetails.Rows.Count > 0
        ? overalldetails.Rows[0]["TotalOverTime"].ToString()
        : "00:00")+"' AS Total_OT_Hours," +
                "CASE WHEN OT.OTMin IS NULL THEN '00:00' WHEN OT.OTMin < 0 THEN '-' + RIGHT('0' + CAST(ABS(OT.OTMin) / 60 AS VARCHAR(2)), 2)  + ':' +  RIGHT('0' + CAST(ABS(OT.OTMin) % 60 AS VARCHAR(2)), 2)  ELSE   RIGHT('0' + CAST(OT.OTMin / 60 AS VARCHAR(2)), 2)  + ':' +   RIGHT('0' + CAST(OT.OTMin % 60 AS VARCHAR(2)), 2) END AS OverTime" +
                " FROM DateSequence_('" + DateTime.Parse(From).ToString("yyyyMMdd") + "', '" + DateTime.Parse(To).ToString("yyyyMMdd") + "') d " +
                " CROSS JOIN Employee_Details e " +
                "   LEFT JOIN Shift_Master SMD ON SMD.sh_id=e.emp_shift "+
                "LEFT JOIN RankedAM am ON am.am_empid=e.emp_id AND am.am_dt=d.Date1 AND am.rn=1 " +
                "LEFT JOIN DailySummary ds ON ds.am_empid=e.emp_id AND ds.am_dt=d.Date1 " +
                "left join Shift_Master sm on sm.sh_id= am.am_shiftid " +
                "CROSS APPLY ( SELECT CASE WHEN ISNULL(am.am_latemincome, 0) > 0 THEN CAST(am.am_latemincome AS INT) WHEN am.am_intime IS NOT NULL AND LTRIM(RTRIM(am.am_intime)) NOT IN ('', '0', '-') AND UPPER(ISNULL(am.am_status, '')) <> 'OD' AND ISNULL(e.emp_type, '') <> 'Contract Labour' AND COALESCE(sm.sh_intime, SMD.sh_intime) IS NOT NULL AND DATEDIFF(MINUTE, CAST(COALESCE(sm.sh_intime, SMD.sh_intime) AS TIME), CAST(am.am_intime AS TIME)) > ISNULL(COALESCE(sm.sh_grace_time, SMD.sh_grace_time), 0) THEN DATEDIFF(MINUTE, CAST(COALESCE(sm.sh_intime, SMD.sh_intime) AS TIME), CAST(am.am_intime AS TIME)) ELSE 0 END AS Late_Minutes ) LateCalc " +
                "CROSS APPLY (   SELECT       CASE WHEN am.am_rec_type = 'Manual' THEN CAST(ISNULL(am.am_ot_min, 0) AS INT) WHEN am.am_ot_min IS NOT NULL AND am.am_ot_min > 0 THEN CAST(am.am_ot_min AS INT) WHEN am.am_work_min IS NULL OR am.am_work_min <= 0 THEN 0 WHEN CAST(am.am_work_min AS INT) > ((CASE WHEN (UPPER(ISNULL(e.emp_type, '')) IN ('CL', 'CONTRACT LABOUR') OR (LEN(LTRIM(RTRIM(ISNULL(e.emp_mc_code, '')))) = 6 AND e.emp_mc_code NOT LIKE '%[^0-9]%')) THEN 720 WHEN LOWER(ISNULL(e.emp_category, '')) = 'general' THEN 510 ELSE 480 END) + CASE WHEN ISNULL(COALESCE(sm.Sh_OT_GraceTime, SMD.Sh_OT_GraceTime), 0) > 0 THEN ISNULL(COALESCE(sm.Sh_OT_GraceTime, SMD.Sh_OT_GraceTime), 0) ELSE 0 END) THEN CAST(am.am_work_min AS INT) - ((CASE WHEN (UPPER(ISNULL(e.emp_type, '')) IN ('CL', 'CONTRACT LABOUR') OR (LEN(LTRIM(RTRIM(ISNULL(e.emp_mc_code, '')))) = 6 AND e.emp_mc_code NOT LIKE '%[^0-9]%')) THEN 720 WHEN LOWER(ISNULL(e.emp_category, '')) = 'general' THEN 510 ELSE 480 END) + CASE WHEN ISNULL(COALESCE(sm.Sh_OT_GraceTime, SMD.Sh_OT_GraceTime), 0) > 0 THEN ISNULL(COALESCE(sm.Sh_OT_GraceTime, SMD.Sh_OT_GraceTime), 0) ELSE 0 END) ELSE 0 END AS OTMin) OT" +
                " WHERE e.emp_status='Active' " + condi;
            //string q = " SELECT emp_code as Code,emp_name as Name,emp_designation as Designation,sm.sh_shift,am.am_intime,am.am_outtime,emp_department as Department,FORMAT(Date1, 'dd/MM/yyyy') AS Date, " +
            //    " Emp_Code as Emp_Code,isnull(am_intime,'0') as Intime,isnull(am_outtime,'0') as Outtime,am_punches as Punches,isnull(right('0'+ cast( cast((am_work_min/60) as int) as varchar(44)),2)+ ':'+  " +
            //    "right('0'+ cast(cast(am_work_min as int)-(cast((am_work_min/60) as int)*60) as varchar(44)),2),'00:00')  as WorkMin,"+
                
            //    " case when DATENAME(weekday, d.Date1) = 'Sunday' and am_status is NULL  then 'W' " +
            //    "      else isnull(am.am_status,'A') end as Status ," +
            //    "ISNULL(  RIGHT('0' + CAST( CAST( (DATEDIFF(MINUTE, CAST(am.am_intime AS TIME), CAST(am.am_outtime AS TIME)) -  ISNULL(DATEDIFF(MINUTE, CAST(sm.sh_intime AS TIME), CAST(sm.sh_outtime AS TIME)),480) ) / 60 AS INT ) AS VARCHAR(44) ), 2)+ ':' +RIGHT('0' + CAST((DATEDIFF(MINUTE, CAST(am.am_intime AS TIME), CAST(am.am_outtime AS TIME))-  ISNULL(DATEDIFF(MINUTE, CAST(sm.sh_intime AS TIME), CAST(sm.sh_outtime AS TIME)),480) ) % 60 AS VARCHAR(44)" +
            //    " ), 2), '00:00') AS OverTime" +
            //    " FROM DateSequence_('" + DateTime.Parse(From).ToString("yyyyMMdd") + "', '" + DateTime.Parse(To).ToString("yyyyMMdd") + "') d " +
            //    " CROSS JOIN Employee_Details e LEFT JOIN Attendance_Master am ON am.am_empid=e.emp_id AND am.am_date=d.Date1 left join Shift_Master sm on sm.sh_id= am.am_shiftid " +
            //    " WHERE e.emp_status='Active' " + condi;
                DataTable dt = GITAPI.dbFunctions.getTable(q);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }
        [HttpGet]
        public string Get_Leave_Punch_Details(string Fromdate,string Todate, string branch, string Department,string EMP, string Company)
        {
            //DateTime firstday = DateTime.Parse(Date); // Example date
            //firstday = new DateTime(firstday.Year, firstday.Month, 1);
            DateTime from = DateTime.Parse(Fromdate);

            string From = from.ToString("yyyy-MM-dd");
            DateTime to = DateTime.Parse(Todate);

            //DateTime lastDay = DateTime.Parse(To); // Example date
           // DateTime lastDay = firstday.AddMonths(1).AddDays(-1);

            string To = to.ToString("yyyy-MM-dd");
            string condi = "";
            if (!string.IsNullOrEmpty(EMP) && EMP != "0")
            {
                condi += " and  e.emp_code='" + EMP + "'";
            }
            if(branch!="0")
            {
                condi += " and emp_branch='" + branch + "'";
            }
            condi += " order by convert(int,emp_code) asc";
            string q = " SELECT emp_code as Code,emp_name as Name,emp_designation as Designation,sm.sh_shift,am.am_intime,am.am_outtime,emp_department as Department,FORMAT(Date1, 'dd/MM/yyyy') AS Date, " +
                " Emp_Code as Emp_Code,isnull(am_intime,'0') as Intime,isnull(am_outtime,'0') as Outtime,am_punches as Punches,isnull(right('0'+ cast( cast((am_work_min/60) as int) as varchar(44)),2)+ ':'+  " +
                "right('0'+ cast(cast(am_work_min as int)-(cast((am_work_min/60) as int)*60) as varchar(44)),2),'00:00')  as WorkMin,"+
                
                " case when DATENAME(weekday, d.Date1) = 'Sunday' and am_status is NULL  then 'W' " +
                "      else isnull(am.am_status,'A') end as Status ," +
                "ISNULL(  RIGHT('0' + CAST( CAST( (DATEDIFF(MINUTE, CAST(am.am_intime AS TIME), CAST(am.am_outtime AS TIME)) -  ISNULL(DATEDIFF(MINUTE, CAST(sm.sh_intime AS TIME), CAST(sm.sh_outtime AS TIME)),480) ) / 60 AS INT ) AS VARCHAR(44) ), 2)+ ':' +RIGHT('0' + CAST((DATEDIFF(MINUTE, CAST(am.am_intime AS TIME), CAST(am.am_outtime AS TIME))-  ISNULL(DATEDIFF(MINUTE, CAST(sm.sh_intime AS TIME), CAST(sm.sh_outtime AS TIME)),480) ) % 60 AS VARCHAR(44)" +
                " ), 2), '00:00') AS OverTime" +
                " FROM DateSequence_('" + DateTime.Parse(From).ToString("yyyyMMdd") + "', '" + DateTime.Parse(To).ToString("yyyyMMdd") + "') d " +
                " CROSS JOIN Employee_Details e LEFT JOIN Attendance_Master am ON am.am_empid=e.emp_id AND am.am_date=d.Date1 left join Shift_Master sm on sm.sh_id= am.am_shiftid " +
                " WHERE e.emp_status='Active' and am.am_status not in ('P','OD','A') " + condi;
                DataTable dt = GITAPI.dbFunctions.getTable(q);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }
        [HttpGet]
        public string Get_LatePunch_Details(string Fromdate,string Todate, string branch, string Department,string EMP, string Company)
        {
            //DateTime firstday = DateTime.Parse(Date); // Example date
            //firstday = new DateTime(firstday.Year, firstday.Month, 1);
            DateTime from = DateTime.Parse(Fromdate);

            string From = from.ToString("yyyy-MM-dd");
            DateTime to = DateTime.Parse(Todate);

            //DateTime lastDay = DateTime.Parse(To); // Example date
           // DateTime lastDay = firstday.AddMonths(1).AddDays(-1);

            string To = to.ToString("yyyy-MM-dd");
            string condi = "";
            if (!string.IsNullOrEmpty(EMP) && EMP != "0")
            {
                condi += " and  e.emp_code='" + EMP + "'";
            }
            if(branch!="0")
            {
                condi += " and emp_branch='" + branch + "'";
            }
            condi += " order by Date1,convert(int,emp_code) asc";
            string q = " SELECT emp_code as Code,emp_name as Name,emp_designation as Designation,emp_department as Department,FORMAT(Date1, 'dd/MM/yyyy') AS Date, " +
                " Emp_Code as Emp_Code,isnull(am_intime,'0') as Intime,isnull(am_outtime,'0') as Outtime,am_punches as Punches,isnull(right('0'+ cast( cast((am_work_min/60) as int) as varchar(44)),2)+ ':'+  " +
                "right('0'+ cast(cast(am_work_min as int)-(cast((am_work_min/60) as int)*60) as varchar(44)),2),'00:00')  as WorkMin,"+
                
                " case when DATENAME(weekday, d.Date1) = 'Sunday' and am_status is NULL  then 'W' " +
                "      else isnull(am.am_status,'A') end as Status ," +
                "ISNULL(  RIGHT('0' + CAST( CAST( (DATEDIFF(MINUTE, CAST(am.am_intime AS TIME), CAST(am.am_outtime AS TIME)) -  ISNULL(DATEDIFF(MINUTE, CAST(sm.sh_intime AS TIME), CAST(sm.sh_outtime AS TIME)),480) ) / 60 AS INT ) AS VARCHAR(44) ), 2)+ ':' +RIGHT('0' + CAST((DATEDIFF(MINUTE, CAST(am.am_intime AS TIME), CAST(am.am_outtime AS TIME))-  ISNULL(DATEDIFF(MINUTE, CAST(sm.sh_intime AS TIME), CAST(sm.sh_outtime AS TIME)),480) ) % 60 AS VARCHAR(44)" +
                " ), 2), '00:00') AS OverTime," +
                "ISNULL(  RIGHT('0' + CAST( CAST( (DATEDIFF(MINUTE, CAST(sm.sh_intime AS TIME),CAST(am_intime AS TIME))    ) / 60 AS INT ) AS VARCHAR(44)  ), 2)"+
                "    + ':' + RIGHT('0' + CAST( (DATEDIFF(MINUTE, CAST(sm.sh_intime AS TIME),CAST(am_intime AS TIME)) ) % 60 AS VARCHAR(44)   ), 2),  '00:00') AS LATE_PUNCH"+
                " FROM DateSequence_('" + DateTime.Parse(From).ToString("yyyyMMdd") + "', '" + DateTime.Parse(To).ToString("yyyyMMdd") + "') d " +
                " CROSS JOIN Employee_Details e LEFT JOIN Attendance_Master am ON am.am_empid=e.emp_id AND am.am_date=d.Date1 left join Shift_Master sm on sm.sh_id= am.am_shiftid " +
                " WHERE e.emp_status='Active' " + condi;
            DataTable dt = GITAPI.dbFunctions.getTable(q);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }



        [HttpGet]
        public string get_Employee_punch(string Date, string branch, string Department, string Shift,string Type, string Company)
        {
            string targetDate = DateTime.Parse(Date).ToString("yyyy-MM-dd");
            string condi = "";
            if (branch != "0")
            {
                condi += " and e.emp_branch='" + branch + "'";
            }
            if (!string.IsNullOrEmpty(Type) && Type != "0" && Type.ToLower() != "all")
            {
                condi += " and e.emp_type='" + Type + "'";
            }

            condi += " order by convert(int,e.emp_code) asc";
            string q = " DECLARE @TargetDate DATE = '" + targetDate + "'; " +
                " DECLARE @NextDate DATE = DATEADD(DAY, 1, @TargetDate); " +
                " select isnull(am.am_id,0) as ID, cast(e.emp_code as varchar) as Code, e.emp_name as [Name], " +
                " e.emp_designation as Designation,e.emp_category as Category, '' as Shift,isnull(am.am_intime,'-') as Intime, " +
                " isnull(am.am_outtime,'-') as Outtime,isnull(am.am_latemincome,0) as LateMin, " +
                " case when DATENAME(weekday, isnull(am.am_date, @TargetDate))='Sunday' " +
                " and am.am_status is null then 'W' else isnull(am.am_status,'A') end as [Status], " +
                " isnull(am.am_punches,'') as Punches,isnull(right('0'+ cast( cast((am.am_work_min/60) as int) as varchar(44)),2)+ ':'+ " +
                " right('0'+ cast(cast(am.am_work_min as int)-(cast((am.am_work_min/60) as int)*60) as varchar(44)),2),'00:00') " +
                " as WorkHours from Employee_Details e WITH (NOLOCK) left outer join Attendance_Master am WITH (NOLOCK) on am.am_empid=e.emp_id " +
                " and am.am_date >= @TargetDate and am.am_date < @NextDate " +
                " where e.emp_status='Active' " + condi;
            DataTable dt = GITAPI.dbFunctions.getTable(q);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }




        [HttpGet]
        public string get_Employee_Monthly_Reports(string Date = "", string branch = "0", string Department = "All", string Shift = "All", string Type = "0", string Company = "", string From = "", string To = "")
        {
            DateTime fromDate;
            DateTime toDate;

            if (!string.IsNullOrEmpty(From) && !string.IsNullOrEmpty(To) && DateTime.TryParse(From, out fromDate) && DateTime.TryParse(To, out toDate))
            {
                if (fromDate > toDate)
                {
                    return GITAPI.dbFunctions.GetJSONString(new DataTable());
                }
                From = fromDate.ToString("yyyy-MM-dd");
                To = toDate.ToString("yyyy-MM-dd");
            }
            else
            {
                DateTime firstday = !string.IsNullOrEmpty(Date) ? DateTime.Parse(Date) : DateTime.Now; // Example date
                firstday = new DateTime(firstday.Year, firstday.Month, 1);
                From = firstday.ToString("yyyy-MM-dd");
                DateTime lastDay = firstday.AddMonths(1).AddDays(-1);
                To = lastDay.ToString("yyyy-MM-dd");
            }

            string condi = "";
            if (!string.IsNullOrEmpty(branch) && branch != "0")
            {
                condi += " and emp_branch='" + branch + "'";
            }
            if (!string.IsNullOrEmpty(Type) && Type != "0" && Type.ToLower() != "all")
            {
                condi += " and emp_type='" + Type + "'";
            }
            if (!string.IsNullOrEmpty(Department) && Department != "0" && Department.ToLower() != "all")
            {
                condi += " and emp_department='" + Department + "'";
            }
            if (!string.IsNullOrEmpty(Shift) && Shift != "0" && Shift.ToLower() != "all")
            {
                condi += " and emp_shift='" + Shift + "'";
            }
            string fromSql = DateTime.Parse(From).ToString("yyyy-MM-dd");
            string toSql = DateTime.Parse(To).ToString("yyyy-MM-dd");
            string q = " DECLARE @FromDate DATE = '" + fromSql + "', @ToDate DATE = '" + toSql + "'; " +
                " DECLARE @ToNext DATE = DATEADD(DAY, 1, @ToDate); " +
                " SELECT emp_id, emp_mc_code, emp_code, emp_name, emp_designation, emp_department, emp_category " +
                " INTO #Emps FROM Employee_Details WITH (NOLOCK) WHERE emp_status='Active' " + condi + "; " +
                " SELECT COALESCE(e1.emp_id, e2.emp_id) AS emp_id, CAST(am.am_date AS DATE) AS am_dt, " +
                " am.AM_Status, am.am_leave_type, am.AM_lateMinCome, am.AM_LateGo " +
                " INTO #AM FROM Attendance_Master am WITH (NOLOCK) " +
                " LEFT JOIN #Emps e1 ON am.am_empid = e1.emp_id " +
                " LEFT JOIN #Emps e2 ON ISNULL(am.am_empid, 0) = 0 AND am.am_emp_code = e2.emp_mc_code " +
                " WHERE am.am_date >= @FromDate AND am.am_date < @ToNext " +
                " AND ISNULL(am.am_active_status, 'A') = 'A' " +
                " AND (e1.emp_id IS NOT NULL OR e2.emp_id IS NOT NULL); " +
                " SELECT emp_id, am_dt, " +
                " MAX(CASE WHEN AM_Status = 'P' THEN 1 ELSE 0 END) AS HasP, " +
                " MAX(CASE WHEN am_leave_type = 0.5 THEN 1 ELSE 0 END) AS HasHalfLeave, " +
                " MAX(AM_Status) AS AnyStatus, " +
                " SUM(CASE WHEN AM_Status = 'CL' THEN CASE WHEN ISNULL(am_leave_type, 0) > 0 THEN am_leave_type ELSE 1.0 END WHEN AM_Status IN ('CL/2', 'CL/LOP') THEN 0.5 ELSE 0.0 END) AS CL_Val, " +
                " SUM(CASE WHEN AM_Status = 'EL' THEN CASE WHEN ISNULL(am_leave_type, 0) > 0 THEN am_leave_type ELSE 1.0 END WHEN AM_Status IN ('EL/2', 'EL/LOP') THEN 0.5 ELSE 0.0 END) AS EL_Val, " +
                " SUM(CASE WHEN AM_Status = 'PL' THEN CASE WHEN ISNULL(am_leave_type, 0) > 0 THEN am_leave_type ELSE 1.0 END WHEN AM_Status IN ('PL/2', 'PL/LOP') THEN 0.5 ELSE 0.0 END) AS PL_Val, " +
                " SUM(CASE WHEN AM_lateMinCome IS NOT NULL THEN CONVERT(INT, AM_lateMinCome) ELSE 0 END) AS LateMin, " +
                " SUM(CASE WHEN AM_LateGo IS NOT NULL THEN CONVERT(INT, AM_LateGo) ELSE 0 END) AS OTMin " +
                " INTO #DailyAM FROM #AM GROUP BY emp_id, am_dt; " +
                " ;WITH Dates AS (SELECT @FromDate AS Date1 UNION ALL SELECT DATEADD(DAY, 1, Date1) FROM Dates WHERE Date1 < @ToDate) " +
                " SELECT e.emp_code AS Code,e.emp_name as Name,e.emp_designation as Designation, " +
                " e.emp_department as Department,e.emp_category as Category,COUNT(*) AS Total_Days, " +
                " CAST(SUM(CASE WHEN am.HasP = 1 AND am.HasHalfLeave = 1 THEN 0.5 WHEN ISNULL(am.AnyStatus,'A') NOT IN ('A', '-', 'L') OR DATENAME(WEEKDAY,d.Date1)='Sunday' THEN 1.0 ELSE 0.0 END) AS DECIMAL(18,1)) AS Present_Days, " +
                " COUNT(CASE WHEN ISNULL(am.AnyStatus, 'A') = 'W' OR DATENAME(WEEKDAY, d.Date1) = 'Sunday' THEN 1 END) AS SunDays, " +
                " COUNT(CASE WHEN ISNULL(am.AnyStatus, 'A') IN ('W', 'L', 'H') THEN 1 END) AS HoliDays, " +
                " COUNT(CASE WHEN ISNULL(am.AnyStatus, 'A') IN ('A', '-', 'L') AND DATENAME(WEEKDAY, d.Date1) <> 'Sunday' THEN 1 END) AS Absent_Days, " +
                " CAST(SUM(ISNULL(am.CL_Val, 0.0)) AS DECIMAL(18,1)) AS CL, " +
                " CAST(SUM(ISNULL(am.EL_Val, 0.0)) AS DECIMAL(18,1)) AS EL, " +
                " CAST(SUM(ISNULL(am.PL_Val, 0.0)) AS DECIMAL(18,1)) AS PL, " +
                " SUM(ISNULL(am.LateMin, 0)) AS LateMin, " +
                " SUM(ISNULL(am.OTMin, 0)) AS OTMin " +
                " FROM Dates d CROSS JOIN #Emps e LEFT JOIN #DailyAM am ON am.emp_id = e.emp_id AND am.am_dt = d.Date1 " +
                " GROUP BY e.emp_code,e.emp_name,e.emp_designation,e.emp_department,e.emp_category " +
                " ORDER BY convert(int,e.emp_code) asc OPTION (MAXRECURSION 0); " +
                " DROP TABLE #Emps; DROP TABLE #AM; DROP TABLE #DailyAM;";
            DataTable dt = GITAPI.dbFunctions.getTable(q);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }


        [HttpGet]
        public string get_Monthly_Attendance_Details(string Date, string branch, string Department, string Shift, string isweek, string Company)
        {

            DateTime firstday = DateTime.Parse(Date); // Example date
            firstday = new DateTime(firstday.Year, firstday.Month, 1);


            string From = firstday.ToString("yyyy-MM-dd");


            //DateTime lastDay = DateTime.Parse(To); // Example date
            DateTime lastDay = firstday.AddMonths(1).AddDays(-1);
            string condi = "";
            string To = lastDay.ToString("yyyy-MM-dd");
            if (branch != "0")
            {
                condi += " and emp_branch=''" + branch + "''";
            }
            string weekend_query = "";
            if(isweek=="Yes")
            {
                weekend_query = "case when DATENAME(weekday, d.Date1) = ''Sunday'' and am_status is NULL then ''W'' else isnull(am.am_status, ''A'') end ";
            }
            else
            {
                weekend_query = "isnull(am.am_status, ''A'') ";
            }

            string query = " DECLARE @cols AS NVARCHAR(MAX), " +
                " @query AS NVARCHAR(MAX); " +
                " select @cols = STUFF((SELECT ',' + QUOTENAME(Date1) from (select format(Date1,'dd') as Date1 " +
                " from DateSequence_('" + DateTime.Parse(From).ToString("yyyyMMdd") + "','" + DateTime.Parse(To).ToString("yyyyMMdd") + "') ) as x FOR XML PATH(''), TYPE).value('.', 'NVARCHAR(MAX)'), 1, 1, '') " +
                " SET @query = N' SELECT Code,Name,Department,Designation,T,P,A,T-P-A AS L, ' + @cols + N'FROM ( " +
                " SELECT emp_mc_code AS Code,emp_name AS Name,emp_department AS Department, emp_designation AS Designation, " +weekend_query+ "  AS Status, " +
                " format(Date1,''dd'') AS Date1 FROM DateSequence_(''" + DateTime.Parse(From).ToString("yyyyMMdd") + "'', ''" + DateTime.Parse(To).ToString("yyyyMMdd") + "'') d " +
                " CROSS JOIN Employee_Details e LEFT JOIN Attendance_Master am ON am.am_empid=e.emp_id AND am.am_date = d.Date1 " +
                " WHERE e.emp_status=''Active'' "+ condi + ") x PIVOT ( MAX(Status) FOR Date1 IN (' + @cols + N') ) AS PivotTable " +
                " CROSS APPLY ( SELECT COUNT(d.Date1) AS T,SUM(CASE WHEN ISNULL(am.am_status, ''A'')=''P'' THEN 1 ELSE 0 END) AS P, " +
                " SUM(CASE WHEN ISNULL(am.am_status, ''A'')=''A'' THEN 1 ELSE 0 END) AS A, " +
                " SUM(CASE WHEN ISNULL(am.am_status, ''A'')=''L'' THEN 1 ELSE 0 END) AS L FROM DateSequence_(''" + DateTime.Parse(From).ToString("yyyyMMdd") + "'', ''" + DateTime.Parse(To).ToString("yyyyMMdd") + "'') d " +
                " CROSS JOIN Employee_Details e LEFT JOIN Attendance_Master am ON am.am_empid=e.emp_id AND am.am_date = d.Date1 " +
                " WHERE e.emp_status=''Active'' " + condi + " and emp_mc_code = PivotTable.Code ) a' " +
                " EXEC sp_executesql @query ";
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string s = GITAPI.dbFunctions.GetJSONString(dt);
            return s;
        }

        [HttpGet]
        public string get_Monthly_Attendance_punch(string Date = "", string branch = "0", string Department = "All", string Shift = "All", string isweek = "No", string Company = "", string Type = "0", string From = "", string To = "")
        {
            DateTime fromDate;
            DateTime toDate;

            if (!string.IsNullOrEmpty(From) && !string.IsNullOrEmpty(To) && DateTime.TryParse(From, out fromDate) && DateTime.TryParse(To, out toDate))
            {
                if (fromDate > toDate)
                {
                    return GITAPI.dbFunctions.GetJSONString(new DataTable());
                }
                From = fromDate.ToString("yyyy-MM-dd");
                To = toDate.ToString("yyyy-MM-dd");
            }
            else
            {
                DateTime firstday = !string.IsNullOrEmpty(Date) ? DateTime.Parse(Date) : DateTime.Now; // Example date
                firstday = new DateTime(firstday.Year, firstday.Month, 1);
                From = firstday.ToString("yyyy-MM-dd");
                DateTime lastDay = firstday.AddMonths(1).AddDays(-1);
                To = lastDay.ToString("yyyy-MM-dd");
            }

            string condi = "";
            if (!string.IsNullOrEmpty(branch) && branch != "0")
            {
                condi += " and emp_branch=''" + branch + "''";
            }
            if (!string.IsNullOrEmpty(Department) && Department != "0" && Department.ToLower() != "all")
            {
                condi += " and emp_department=''" + Department + "''";
            }
            if (!string.IsNullOrEmpty(Type) && Type != "0" && Type.ToLower() != "all")
            {
                condi += " and emp_type=''" + Type + "''";
            }
            if (!string.IsNullOrEmpty(Shift) && Shift != "0" && Shift.ToLower() != "all")
            {
                condi += " and emp_shift=''" + Shift + "''";
            }
            string fromSql = DateTime.Parse(From).ToString("yyyyMMdd");
            string toNextSql = DateTime.Parse(To).AddDays(1).ToString("yyyyMMdd");
            string weekend_query = "";
            if (isweek == "Yes")
            {
                weekend_query = " CASE WHEN am.HasP = 1 AND am.HasHalfLeave = 1 THEN ''HF/P'' WHEN am.am_Weekoff = ''WeekOff'' THEN ''WOFF'' WHEN (e.Emp_WeekOff IS NOT NULL AND DATENAME(WEEKDAY, d.Date1) = e.Emp_WeekOff) THEN ''WOFF'' ELSE ISNULL(''('' + FORMAT(CAST(am.am_intime AS datetime), ''hh:mm tt'') + '') ''+case when am.am_intime=am.am_outtime then '''' else ''-('' + FORMAT(CAST(am.am_outtime AS datetime), ''hh:mm tt'') + '')'' end, ISNULL(am.AnyStatus,''A'')) END ";
            }
            else
            {
                weekend_query = " CASE WHEN am.HasP = 1 AND am.HasHalfLeave = 1 THEN ''HF/P'' ELSE ISNULL(''('' + FORMAT(CAST(am.am_intime AS datetime), ''hh:mm tt'') + '') ''+case when am.am_intime=am.am_outtime then '''' else ''-('' + FORMAT(CAST(am.am_outtime AS datetime), ''hh:mm tt'') + '')'' end, ISNULL(am.AnyStatus,''A'')) END ";
            }
            string query = " DECLARE @cols AS NVARCHAR(MAX), @query AS NVARCHAR(MAX); " +
                " SELECT @cols = STUFF((SELECT ',' + QUOTENAME(Date1) FROM (SELECT DISTINCT FORMAT(Date1,'dd') AS Date1 " +
                " FROM DateSequence_('" + fromSql + "','" + DateTime.Parse(To).ToString("yyyyMMdd") + "') ) AS x ORDER BY Date1 FOR XML PATH(''), TYPE).value('.', 'NVARCHAR(MAX)'), 1, 1, ''); " +
                " IF @cols IS NULL OR @cols = '' BEGIN SELECT '' AS Code WHERE 1=0; RETURN; END " +
                " SET @query = N' WITH Dates AS ( " +
                "   SELECT Date1, FORMAT(Date1, ''dd'') AS DateDay, DATENAME(WEEKDAY, Date1) AS DayName " +
                "   FROM DateSequence_(''" + fromSql + "'', ''" + DateTime.Parse(To).ToString("yyyyMMdd") + "'') " +
                " ), " +
                " FilteredEmployees AS ( " +
                "   SELECT emp_id, emp_code, emp_mc_code, emp_name, emp_department, emp_designation, Emp_WeekOff, emp_status " +
                "   FROM Employee_Details WITH (NOLOCK) " +
                "   WHERE emp_status = ''Active'' " + condi +
                " ), " +
                " FilteredAM AS ( " +
                "   SELECT COALESCE(e1.emp_id, e2.emp_id) AS emp_id, CAST(am.am_date AS DATE) AS am_dt, " +
                "          am.am_status, am.am_leave_type, am.am_Weekoff, am.am_intime, am.am_outtime " +
                "   FROM Attendance_Master am WITH (NOLOCK) " +
                "   LEFT JOIN FilteredEmployees e1 ON am.am_empid = e1.emp_id " +
                "   LEFT JOIN FilteredEmployees e2 ON ISNULL(am.am_empid, 0) = 0 AND am.am_emp_code = e2.emp_mc_code " +
                "   WHERE am.am_date >= ''" + fromSql + "'' AND am.am_date < ''" + toNextSql + "'' " +
                "     AND ISNULL(am.am_active_status, ''A'') = ''A'' " +
                "     AND (e1.emp_id IS NOT NULL OR e2.emp_id IS NOT NULL) " +
                " ), " +
                " DailyAM AS ( " +
                "   SELECT emp_id, am_dt, " +
                "          MAX(CASE WHEN am_status = ''P'' THEN 1 ELSE 0 END) AS HasP, " +
                "          MAX(CASE WHEN am_leave_type = 0.5 THEN 1 ELSE 0 END) AS HasHalfLeave, " +
                "          MAX(am_status) AS AnyStatus, " +
                "          MAX(am_Weekoff) AS am_Weekoff, " +
                "          COALESCE(MAX(CASE WHEN am_status = ''P'' THEN am_intime END), MAX(am_intime)) AS am_intime, " +
                "          COALESCE(MAX(CASE WHEN am_status = ''P'' THEN am_outtime END), MAX(am_outtime)) AS am_outtime, " +
                "          SUM(CASE WHEN am_status = ''CL'' THEN CASE WHEN ISNULL(am_leave_type, 0) > 0 THEN am_leave_type ELSE 1.0 END ELSE 0.0 END) AS CL_Val, " +
                "          SUM(CASE WHEN am_status = ''EL'' THEN CASE WHEN ISNULL(am_leave_type, 0) > 0 THEN am_leave_type ELSE 1.0 END ELSE 0.0 END) AS EL_Val " +
                "   FROM FilteredAM " +
                "   GROUP BY emp_id, am_dt " +
                " ), " +
                " BaseAttendance AS ( " +
                "   SELECT " +
                "     e.emp_mc_code AS Code, " +
                "     e.emp_id, " +
                "     e.emp_name AS Name, " +
                "     e.emp_department AS Department, " +
                "     e.emp_designation AS Designation, " +
                "     d.DateDay, " +
                "     " + weekend_query + " AS DailyStatus, " +
                "     CASE WHEN am.HasP = 1 AND am.HasHalfLeave = 1 THEN 0.5 WHEN ISNULL(am.AnyStatus, ''A'') IN (''P'') THEN 1.0 ELSE 0.0 END AS IsP, " +
                "     CASE WHEN ISNULL(am.AnyStatus, ''A'')=''A'' AND NOT (e.Emp_WeekOff IS NOT NULL AND d.DayName = e.Emp_WeekOff) THEN 1 ELSE 0 END AS IsA, " +
                "     CASE WHEN ISNULL(am.AnyStatus, ''A'')=''L'' THEN 1 ELSE 0 END AS IsL, " +
                "     ISNULL(am.CL_Val, 0.0) AS IsCL, " +
                "     ISNULL(am.EL_Val, 0.0) AS IsEL, " +
                "     CASE WHEN ISNULL(am.AnyStatus, ''A'')=''OD'' THEN 1 ELSE 0 END AS IsOD, " +
                "     CASE WHEN am.am_Weekoff = ''WeekOff'' OR am.AnyStatus=''WOFF'' OR (ISNULL(am.HasP, 0) = 0 AND ISNULL(am.HasHalfLeave, 0) = 0 AND e.Emp_WeekOff IS NOT NULL AND d.DayName = e.Emp_WeekOff) THEN 1 ELSE 0 END AS IsWO, " +
                "     CASE WHEN ISNULL(am.AnyStatus, ''A'')=''COFF'' THEN 1 ELSE 0 END AS IsCOFF, " +
                "     CASE WHEN ISNULL(am.AnyStatus, ''A'')=''H'' THEN 1 ELSE 0 END AS IsH " +
                "   FROM Dates d " +
                "   CROSS JOIN FilteredEmployees e " +
                "   LEFT JOIN DailyAM am ON am.emp_id = e.emp_id AND am.am_dt = d.Date1 " +
                " ), " +
                " EmpSummary AS ( " +
                "   SELECT " +
                "     Code, " +
                "     COUNT(*) AS T, " +
                "     SUM(IsP) AS P, " +
                "     SUM(IsA) AS A, " +
                "     SUM(IsL) AS L, " +
                "     SUM(IsCL) AS CL, " +
                "     SUM(IsEL) AS EL, " +
                "     SUM(IsOD) AS OD, " +
                "     SUM(IsWO) AS W_off, " +
                "     SUM(IsCOFF) AS COFF, " +
                "     SUM(IsH) AS PHD " +
                "   FROM BaseAttendance " +
                "   GROUP BY Code " +
                " ), " +
                " PivotedData AS ( " +
                "   SELECT Code, Name, Department, Designation, DailyStatus, DateDay " +
                "   FROM BaseAttendance " +
                " ) " +
                " SELECT p.Code, p.Name, p.Department, p.Designation, s.T, s.P, s.A, s.L AS L, s.CL, s.EL, s.OD, s.W_off, s.PHD, s.COFF, ' + @cols + ' " +
                " FROM PivotedData PIVOT ( MAX(DailyStatus) FOR DateDay IN (' + @cols + N') ) AS p " +
                " INNER JOIN EmpSummary s ON s.Code = p.Code " +
                " ORDER BY p.Code ASC; '; " +
                " EXEC sp_executesql @query; ";
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string s = GITAPI.dbFunctions.GetJSONString(dt);
            return s;
        }

        [HttpGet]
        public string get_MonthlyEmployeeSalary(string Date, string branch, string Department, string Shift, string Company)
        {
            string condi = "";
            if (branch != "0")
            {
                condi += " and emp_branch='" + branch + "' and emp_type='Staff'";
            }
            condi += " order by convert(int,s.Emp_Code) asc";
            string q = " select s.ID,s.Emp_Code,s.Emp_Name,s.Emp_Department,FORMAT(s.Paying_Month,'MMMM-yy') as [Month], " +
                " e.emp_category as Category,s.Account_Number,s.Paying_Mode,s.Total_Salary,s.Total_Salar_Earned, " +
                " s.Total_Deduct,D_LOP_Amount,s.Take_Home from Monthly_Salary_Details s " +
                " left outer join Employee_Details e on e.emp_id=s.Emp_id " +
                " where convert(VARCHAR(6),s.Paying_Month,112)='" + DateTime.Parse(Date).ToString("yyyyMM") + "'" + condi;
            DataTable dt = GITAPI.dbFunctions.getTable(q);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }

        [HttpGet]
        public IHttpActionResult Get_Leave_Summary_Report(
            string FromDate, 
            string ToDate, 
            string EmpId = "", 
            string Branch = "", 
            string Department = "", 
            string Category = "", 
            string EmpType = "", 
            string LeaveType = "", 
            string EmpStatus = "Active", 
            string IncludeZero = "0",
            string Company = "0")
        {
            try
            {
                // 1. Validation
                if (string.IsNullOrEmpty(FromDate) || string.IsNullOrEmpty(ToDate))
                {
                    return BadRequest("From Date and To Date are required.");
                }

                DateTime fromDt, toDt;
                if (!DateTime.TryParse(FromDate, out fromDt) || !DateTime.TryParse(ToDate, out toDt))
                {
                    return BadRequest("Invalid date format. Expected YYYY-MM-DD.");
                }

                if (fromDt > toDt)
                {
                    return BadRequest("From Date cannot be greater than To Date.");
                }

                if (fromDt.Year != toDt.Year)
                {
                    return BadRequest("From Date and To Date must be within the same calendar year.");
                }

                if ((toDt - fromDt).TotalDays > 366)
                {
                    return BadRequest("Date range cannot exceed 366 days.");
                }

                // 2. Execute Stored Procedure
                using (SqlConnection con = new SqlConnection(GITAPI.dbFunctions.connectionstring))
                {
                    using (SqlCommand cmd = new SqlCommand("dbo.usp_Report_Leave_Summary", con))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.CommandTimeout = 120;

                        cmd.Parameters.Add("@FromDate", SqlDbType.Date).Value = fromDt.Date;
                        cmd.Parameters.Add("@ToDate", SqlDbType.Date).Value = toDt.Date;

                        int empIdInt;
                        if (!string.IsNullOrEmpty(EmpId) && EmpId != "0" && EmpId.ToLower() != "all" && int.TryParse(EmpId, out empIdInt))
                            cmd.Parameters.Add("@EmpId", SqlDbType.Int).Value = empIdInt;
                        else
                            cmd.Parameters.Add("@EmpId", SqlDbType.Int).Value = DBNull.Value;

                        cmd.Parameters.Add("@Branch", SqlDbType.VarChar, 50).Value = 
                            (!string.IsNullOrEmpty(Branch) && Branch != "0" && Branch.ToLower() != "all") ? (object)Branch : DBNull.Value;

                        cmd.Parameters.Add("@Department", SqlDbType.VarChar, 100).Value = 
                            (!string.IsNullOrEmpty(Department) && Department != "0" && Department.ToLower() != "all") ? (object)Department : DBNull.Value;

                        cmd.Parameters.Add("@Category", SqlDbType.VarChar, 50).Value = 
                            (!string.IsNullOrEmpty(Category) && Category != "0" && Category.ToLower() != "all") ? (object)Category : DBNull.Value;

                        cmd.Parameters.Add("@EmpType", SqlDbType.VarChar, 50).Value = 
                            (!string.IsNullOrEmpty(EmpType) && EmpType != "0" && EmpType.ToLower() != "all") ? (object)EmpType : DBNull.Value;

                        cmd.Parameters.Add("@LeaveType", SqlDbType.VarChar, 50).Value = 
                            (!string.IsNullOrEmpty(LeaveType) && LeaveType != "0" && LeaveType.ToLower() != "all") ? (object)LeaveType : DBNull.Value;

                        cmd.Parameters.Add("@EmpStatus", SqlDbType.VarChar, 50).Value = 
                            !string.IsNullOrEmpty(EmpStatus) ? (object)EmpStatus : "Active";

                        cmd.Parameters.Add("@IncludeZero", SqlDbType.Bit).Value = 
                            (IncludeZero == "1" || IncludeZero.ToLower() == "true") ? 1 : 0;

                        using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                        {
                            DataSet ds = new DataSet();
                            da.Fill(ds);

                            DataTable dtSummary = ds.Tables.Count > 0 ? ds.Tables[0] : new DataTable();
                            DataTable dtDetails = ds.Tables.Count > 1 ? ds.Tables[1] : new DataTable();

                            return Ok(new
                            {
                                status = "True",
                                summary = dtSummary,
                                details = dtDetails
                            });
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        [HttpGet]
        public IHttpActionResult Get_Employee_Yearly_Report(int? EmpId = null, int? Year = null)
        {
            try
            {
                if (!EmpId.HasValue || EmpId.Value <= 0)
                    return BadRequest("Valid Employee ID is required.");

                if (!Year.HasValue || Year.Value < 1950 || Year.Value > 2100)
                    return BadRequest("Year must be between 1950 and 2100.");

                using (SqlConnection con = new SqlConnection(GITAPI.dbFunctions.connectionstring))
                using (SqlCommand cmd = new SqlCommand("dbo.usp_Report_Employee_Yearly", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.CommandTimeout = 60;
                    cmd.Parameters.Add("@EmpId", SqlDbType.Int).Value = EmpId.Value;
                    cmd.Parameters.Add("@Year", SqlDbType.Int).Value = Year.Value;

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        DataSet ds = new DataSet();
                        da.Fill(ds);

                        DataTable dtHeader = ds.Tables.Count > 0 ? ds.Tables[0] : new DataTable();
                        DataTable dtMonths = ds.Tables.Count > 1 ? ds.Tables[1] : new DataTable();
                        DataTable dtBalance = ds.Tables.Count > 2 ? ds.Tables[2] : new DataTable();

                        return Ok(new
                        {
                            status = "True",
                            header = dtHeader,
                            months = dtMonths,
                            balance = dtBalance
                        });
                    }
                }
            }
            catch (SqlException sqlEx)
            {
                return BadRequest(sqlEx.Message);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        [HttpGet]
        public IHttpActionResult Get_Employee_Yearly_Daily(int? EmpId = null, int? Year = null, int? Month = null)
        {
            try
            {
                if (!EmpId.HasValue || EmpId.Value <= 0)
                    return BadRequest("Valid Employee ID is required.");

                if (!Year.HasValue || Year.Value < 1950 || Year.Value > 2100)
                    return BadRequest("Year must be between 1950 and 2100.");

                if (Month.HasValue && (Month.Value < 1 || Month.Value > 12))
                    return BadRequest("Month must be between 1 and 12.");

                using (SqlConnection con = new SqlConnection(GITAPI.dbFunctions.connectionstring))
                using (SqlCommand cmd = new SqlCommand("dbo.usp_Report_Employee_Yearly_Daily", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.CommandTimeout = 60;
                    cmd.Parameters.Add("@EmpId", SqlDbType.Int).Value = EmpId.Value;
                    cmd.Parameters.Add("@Year", SqlDbType.Int).Value = Year.Value;
                    cmd.Parameters.Add("@Month", SqlDbType.Int).Value = Month.HasValue ? (object)Month.Value : DBNull.Value;

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        DataTable dtDaily = new DataTable();
                        da.Fill(dtDaily);

                        return Ok(new
                        {
                            status = "True",
                            daily = dtDaily
                        });
                    }
                }
            }
            catch (SqlException sqlEx)
            {
                return BadRequest(sqlEx.Message);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

    }
}
