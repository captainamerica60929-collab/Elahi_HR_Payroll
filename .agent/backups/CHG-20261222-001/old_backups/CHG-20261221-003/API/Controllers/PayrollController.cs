using CrystalDecisions.CrystalReports.Engine;
using CrystalDecisions.Shared;
using DocumentFormat.OpenXml.Bibliography;
using DocumentFormat.OpenXml.Math;
using DocumentFormat.OpenXml.Office2010.Excel;
using Genuine_API.Common;
using Newtonsoft.Json.Linq;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Mail;
using System.Web.Http;


namespace Genuine_API.Controllers
{
    public class PayrollController : ApiController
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

        private DeviceManager deviceManager = new DeviceManager();

        [HttpGet]
        public IHttpActionResult ConnectDevice(string deviceType, string ip, int port)
        {
            try
            {
                int result = deviceManager.ConnectToDevice(deviceType, ip, port);

                if (result == 0)
                    return Ok(new { message = $"{deviceType} Device Connected Successfully", status = "success" });

                return Content(HttpStatusCode.BadRequest, new { message = $"{deviceType} Device Connection Failed", errorCode = result });
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError, new { message = "An error occurred", error = ex.Message });
            }
        }


        [HttpGet]
        public string get_Status_Summary(string Date, string Company, string Type, string branch = "0")
        {
            string condi = "";
            if (!string.IsNullOrEmpty(branch) && branch != "0")
            {
                condi += " and e.emp_branch='" + branch.Replace("'", "''") + "'";
            }
            if (!string.IsNullOrEmpty(Type) && Type != "0")
            {
                condi += " and e.emp_type='" + Type.Replace("'", "''") + "'";
            }
            string dateStr = DateTime.Parse(Date).ToString("yyyyMMdd");
            string nextDateStr = DateTime.Parse(Date).AddDays(1).ToString("yyyyMMdd");
            string Query = @"
WITH AttDeduplicated AS (
    SELECT *,
           ROW_NUMBER() OVER(PARTITION BY am_empid, CAST(am_date AS DATE) ORDER BY am_id DESC) as rn
    FROM Attendance_Master
    WHERE am_date >= '" + dateStr + @"' AND am_date < '" + nextDateStr + @"'
)
SELECT ISNULL(am.am_status, 'A') as Status, COUNT(*) AS Nos
FROM Employee_Details e
LEFT JOIN AttDeduplicated am ON am.am_empid = e.emp_id AND am.rn = 1
WHERE e.emp_status = 'Active' " + condi + @"
GROUP BY ISNULL(am.am_status, 'A')";
            DataTable dt = GITAPI.dbFunctions.getTable(Query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;
        }


        [HttpGet]
        public string get_Dept_Summary(string Date, string branch, string Company, string Type)
        {
            string cte = GetDashboardBaseCte(Date, branch, Type);
            string query = cte + @"
SELECT 
    Department,
    COUNT(*) AS Total,
    SUM(IsPresent) AS Present,
    SUM(IsAbsent) AS Absent,
    SUM(IsLeave) AS Leave
FROM BaseData
GROUP BY Department
ORDER BY Department";
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;
        }
        [HttpGet]
        public string get_Dept_OT_Summary(string Date,string branch,string Company,string Type)
        {
            string condi = "";
            if (branch != "0")
            {
                condi += " and emp_branch='" + branch + "'";
            }
            if( Type != "0")
            {
                condi += " and emp_type='" + Type + "'";
            }
            string query = "select Department,sum(Total) as Total,sum(Present) as Present,sum(Absent) as Absent,sum(Leave) as Leave from( " +
                " SELECT emp_department as Department, COUNT(*) AS Total, " +
                " sum((case when isnull(am_status,'A')='P' then 1 else 0 end)) as Present, " +
                " sum((case when isnull(am_status,'A')='A' then 1 else 0 end)) as Absent, " +
                " sum((case when isnull(am_status,'A')='L' then 1 else 0 end)) as Leave " +
                " from DateSequence_('" + DateTime.Parse(Date).ToString("yyyyMMdd") + "', '" + DateTime.Parse(Date).ToString("yyyyMMdd") + "') d " +
                " CROSS JOIN Employee_Details e LEFT JOIN Attendance_Master am ON " +
                " am.am_empid=e.emp_id AND am.am_date=d.Date1 " +
                " WHERE e.emp_status='Active'  and  convert(varchar,Date1,112)='" + DateTime.Parse(Date).ToString("yyyyMMdd") + "' "+ condi + "" +
               "  GROUP BY emp_department,  am.am_intime,am.am_outtime,e.emp_name " +
               " having ISNULL( DATEDIFF(MINUTE, CAST(am.am_intime AS TIME), CAST(am.am_outtime AS TIME)),480)-  480  >0 " +
               " ) x group by  Department,Total,Present,Absent,Leave ";
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }


        //[HttpGet]
        //public string get_Day_Summary(string Date, string branch, string Company, string Type)
        //{
        //    string condi = "";
        //    if (branch != "0")
        //    {
        //        condi += " and emp_branch='" + branch + "'";
        //    }
        //    if (Type != "0")
        //    {
        //        condi += " and emp_category='" + Type + "'";
        //    }
        //    string query = " SELECT COUNT(*) AS Total,sum((case when isnull(am_status,'A')='P' then 1 else 0 end)) as Present, " +
        //        " sum((case when isnull(am_status,'A')='A' then 1 else 0 end)) as Absent, " +
        //        " sum((case when isnull(am_status,'A')='L' then 1 else 0 end)) as Leave,sum((case when isnull(am_status,'A') in ('OD' , 'od') then 1 else 0 end)) as OD," +
        //        " CASE    WHEN CAST(        CASE           WHEN am.am_shiftid IS NOT NULL THEN SMA.sh_intime            ELSE SME.sh_intime       END AS TIME)    >    CAST(        DATEADD(            MINUTE,            CASE WHEN am.am_shiftid IS NOT NULL THEN SMA.sh_grace_time      ELSE SME.sh_grace_time END,            CAST(am.am_intime AS DATETIME)        ) AS TIME   )    AND UPPER(ISNULL(am.am_status,'')) <> 'OD'   THEN 1    ELSE 0 END AS Late_Comers," +
        //        "Sum(case WHEN CAST(s.sh_outtime AS TIME) >  CAST(am_outtime AS TIME)         AND UPPER(ISNULL(am_status, '')) <> 'OD'   THEN 1       ELSE 0   END) as Early_go, " +
        //        "   SUM( CASE WHEN (DATENAME(WEEKDAY, d.Date1) = e.Emp_WeekOff OR am_Weekoff = 'WeekOff')    THEN 1 ELSE 0 END ) AS WeekOff FROM " +
        //        "  DateSequence_('" + DateTime.Parse(Date).ToString("yyyyMMdd") + "', '" + DateTime.Parse(Date).ToString("yyyyMMdd") + "') d " +
        //        " CROSS JOIN Employee_Details e LEFT JOIN Shift_Master SMA ON SMA.sh_id = am.am_shiftid LEFT JOIN Shift_Master SME ON SME.sh_id = e.emp_shift LEFT JOIN Attendance_Master am ON am.am_empid=e.emp_id " +
        //        " AND am.am_date=d.Date1  WHERE e.emp_status='Active' and Date1='" + DateTime.Parse(Date).ToString("yyyyMMdd") + "' " + condi;
        //    DataTable dt = GITAPI.dbFunctions.getTable(query);
        //    string data = GITAPI.dbFunctions.GetJSONString(dt);
        //    return data;
        //}
        private string GetDashboardBaseCte(string Date, string branch, string Category)
        {
            string dateStr = DateTime.Parse(Date).ToString("yyyyMMdd");
            string nextDateStr = DateTime.Parse(Date).AddDays(1).ToString("yyyyMMdd");
            string targetDateFormatted = DateTime.Parse(Date).ToString("yyyy-MM-dd");

            string condi = "";
            if (!string.IsNullOrEmpty(branch) && branch != "0")
            {
                condi += " and e.emp_branch='" + branch.Replace("'", "''") + "'";
            }
            if (!string.IsNullOrEmpty(Category) && Category != "0")
            {
                condi += " and e.emp_Type='" + Category.Replace("'", "''") + "'";
            }

            return @"
WITH AttDeduplicated AS (
    SELECT *,
           ROW_NUMBER() OVER(PARTITION BY am_empid, CAST(am_date AS DATE) ORDER BY am_id DESC) as rn
    FROM Attendance_Master
    WHERE am_date >= '" + dateStr + @"' AND am_date < '" + nextDateStr + @"'
),
BaseData AS (
    SELECT 
        e.emp_id,
        e.emp_code as Code,
        e.emp_name as Name,
        e.emp_department as Department,
        ISNULL(bm.bm_branch_name, e.emp_branch) as Branch,
        e.emp_branch,
        e.emp_designation as Designation,
        e.emp_contact_no as Contact_No,
        e.emp_type,
        e.Emp_WeekOff,
        '" + targetDateFormatted + @"' as Attendance_Date,
        am.am_id,
        ISNULL(am.am_status, 'A') as Status,
        ISNULL(am.am_intime, '-') as Actual_Punch_In,
        ISNULL(am.am_outtime, '-') as Actual_Punch_Out,
        am.am_latemincome,
        am.am_earliargo,
        am.am_Weekoff,
        s.sh_id as Shift_ID,
        ISNULL(s.sh_shift, '-') as Shift_Name,
        ISNULL(CONVERT(VARCHAR(5), CAST(s.sh_intime AS TIME), 108), '-') as Shift_In_Time,
        ISNULL(CONVERT(VARCHAR(5), CAST(s.sh_outtime AS TIME), 108), '-') as Shift_Out_Time,
        CASE 
            WHEN s.sh_intime IS NOT NULL AND s.sh_outtime IS NOT NULL THEN
                CASE 
                    WHEN CAST(s.sh_intime AS TIME) < CAST(s.sh_outtime AS TIME) 
                        THEN RIGHT('0' + CAST(DATEDIFF(MINUTE, CAST(s.sh_intime AS TIME), CAST(s.sh_outtime AS TIME)) / 60 AS VARCHAR(2)), 2) + ':' + RIGHT('0' + CAST(DATEDIFF(MINUTE, CAST(s.sh_intime AS TIME), CAST(s.sh_outtime AS TIME)) % 60 AS VARCHAR(2)), 2)
                    ELSE 
                        RIGHT('0' + CAST((1440 - DATEDIFF(MINUTE, CAST(s.sh_outtime AS TIME), CAST(s.sh_intime AS TIME))) / 60 AS VARCHAR(2)), 2) + ':' + RIGHT('0' + CAST((1440 - DATEDIFF(MINUTE, CAST(s.sh_outtime AS TIME), CAST(s.sh_intime AS TIME))) % 60 AS VARCHAR(2)), 2)
                END
            ELSE '08:00'
        END as Shift_Hours,
        s.sh_grace_time,
        CASE WHEN UPPER(ISNULL(am.am_status, 'A')) IN ('P', 'PWOF') THEN 1 ELSE 0 END as IsPresent,
        CASE WHEN UPPER(ISNULL(am.am_status, 'A')) = 'A' THEN 1 ELSE 0 END as IsAbsent,
        CASE WHEN UPPER(ISNULL(am.am_status, 'A')) IN ('L', 'CL', 'EL', 'PL', 'SL', 'ML', 'COF', 'COFF', 'LOP', '.5CL.5EL') THEN 1 ELSE 0 END as IsLeave,
        CASE WHEN UPPER(ISNULL(am.am_status, 'A')) IN ('OD', 'O.D') THEN 1 ELSE 0 END as IsOD,
        CASE WHEN (
            (e.Emp_WeekOff IS NOT NULL AND e.Emp_WeekOff <> '' AND DATENAME(WEEKDAY, '" + targetDateFormatted + @"') = e.Emp_WeekOff)
            OR ISNULL(am.am_Weekoff, '') = 'WeekOff'
            OR UPPER(ISNULL(am.am_status, '')) IN ('WOFF', 'WOF', 'W OFF', 'W/OFF', 'AWOF')
        ) THEN 1 ELSE 0 END as IsWeekOff,
        CASE 
            WHEN (
                (LTRIM(RTRIM(ISNULL(am.am_intime, ''))) NOT IN ('', '0', '-'))
                AND
                (LTRIM(RTRIM(ISNULL(am.am_outtime, ''))) IN ('', '0', '-'))
            )
            OR (
                (LTRIM(RTRIM(ISNULL(am.am_outtime, ''))) NOT IN ('', '0', '-'))
                AND
                (LTRIM(RTRIM(ISNULL(am.am_intime, ''))) IN ('', '0', '-'))
            )
            THEN 1 ELSE 0 
        END as IsSinglePunch,
        CASE 
            WHEN ISNULL(am.am_latemincome, 0) > 0 THEN am.am_latemincome
            WHEN am.am_intime IS NOT NULL AND am.am_intime <> '' AND am.am_intime <> '0'
                 AND UPPER(ISNULL(am.am_status, '')) <> 'OD'
                 AND ISNULL(e.emp_type, '') <> 'Contract Labour'
                 AND s.sh_intime IS NOT NULL
                 AND DATEDIFF(MINUTE, CAST(s.sh_intime AS TIME), CAST(am.am_intime AS TIME)) > ISNULL(s.sh_grace_time, 0)
            THEN DATEDIFF(MINUTE, CAST(s.sh_intime AS TIME), CAST(am.am_intime AS TIME))
            ELSE 0 
        END as Late_Minutes,
        CASE 
            WHEN am.am_outtime IS NULL OR am.am_outtime = '' OR am.am_outtime = '0' THEN 0
            WHEN UPPER(ISNULL(am.am_status, '')) = 'OD' THEN 0
            WHEN ISNULL(e.emp_type, '') = 'Contract Labour' THEN 0
            WHEN s.sh_outtime IS NULL THEN 0
            -- Night Shift: sh_intime > sh_outtime (e.g. 22:00 to 06:00)
            WHEN CAST(s.sh_intime AS TIME) > CAST(s.sh_outtime AS TIME) THEN
                CASE 
                    -- Punch out is at/after morning shift out time (e.g. 06:22 vs 06:00) -> NOT early!
                    WHEN CAST(am.am_outtime AS TIME) >= CAST(s.sh_outtime AS TIME) 
                         AND CAST(am.am_outtime AS TIME) <= DATEADD(HOUR, 6, CAST(s.sh_outtime AS TIME)) THEN 0
                    -- Punch out is before shift out time in morning (e.g. 05:30 vs 06:00) -> early by difference
                    WHEN CAST(am.am_outtime AS TIME) < CAST(s.sh_outtime AS TIME) THEN 
                        DATEDIFF(MINUTE, CAST(am.am_outtime AS TIME), CAST(s.sh_outtime AS TIME))
                    -- Punch out is late night before midnight (e.g. 23:30 vs 06:00)
                    WHEN CAST(am.am_outtime AS TIME) >= CAST(s.sh_intime AS TIME) THEN
                        DATEDIFF(MINUTE, CAST(am.am_outtime AS TIME), '23:59:59') + 1 + DATEDIFF(MINUTE, '00:00:00', CAST(s.sh_outtime AS TIME))
                    ELSE 0
                END
            -- Day Shift: sh_intime < sh_outtime (e.g. 09:00 to 17:30)
            ELSE
                CASE 
                    -- Punch out is before shift out time and at/after shift in time
                    WHEN CAST(s.sh_outtime AS TIME) > CAST(am.am_outtime AS TIME)
                         AND CAST(am.am_outtime AS TIME) >= CAST(s.sh_intime AS TIME) THEN
                        DATEDIFF(MINUTE, CAST(am.am_outtime AS TIME), CAST(s.sh_outtime AS TIME))
                    -- If stored am_earliargo > 0, cap it at shift duration
                    WHEN ISNULL(am.am_earliargo, 0) > 0 THEN
                        CASE 
                            WHEN am.am_earliargo > DATEDIFF(MINUTE, CAST(s.sh_intime AS TIME), CAST(s.sh_outtime AS TIME))
                                THEN DATEDIFF(MINUTE, CAST(s.sh_intime AS TIME), CAST(s.sh_outtime AS TIME))
                            ELSE am.am_earliargo
                        END
                    ELSE 0
                END
        END as Early_Minutes,
        CAST(ISNULL(am.am_ot_min, 0) AS INT) as OT_Minutes
    FROM Employee_Details e
    LEFT JOIN AttDeduplicated am ON am.am_empid = e.emp_id AND am.rn = 1
    LEFT JOIN Shift_Master s ON s.sh_id = COALESCE(am.am_shiftid, e.emp_shift)
    LEFT JOIN Branch_Master bm ON bm.bm_id = TRY_CAST(e.emp_branch AS INT)
    WHERE e.emp_status = 'Active' " + condi + @"
)";
        }

        [HttpGet]
        public string get_Day_Summary(string Date, string branch, string Company, string Type)
        {
            string cte = GetDashboardBaseCte(Date, branch, Type);
            string query = cte + @"
SELECT 
    COUNT(*) AS Total,
    SUM(IsPresent) AS Present,
    SUM(IsAbsent) AS Absent,
    SUM(IsLeave) AS Leave,
    SUM(IsOD) AS OD,
    SUM(CASE WHEN Late_Minutes > 0 THEN 1 ELSE 0 END) AS Late_Comers,
    SUM(CASE WHEN Early_Minutes > 0 THEN 1 ELSE 0 END) AS Early_go,
    SUM(IsWeekOff) AS WeekOff,
    SUM(IsSinglePunch) AS Single_Punch,
    SUM(CASE WHEN OT_Minutes > 0 THEN 1 ELSE 0 END) AS Overtime
FROM BaseData";
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;
        }

        [HttpGet]
        public string get_DB_New_Emp(string Date, string Company,string Type)
       {
            string condi = "";
            if(Type != "0") {
                condi = " and emp_type='" +Type+"'";
            }
            DataTable dt = GITAPI.dbFunctions.getTable("SELECT * FROM Employee_Details WHERE convert(varchar(6),emp_doj,112)='" + DateTime.Parse(Date).ToString("yyyyMM") + "' and emp_status='Active' "+ condi);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }
        [HttpGet]
        public IHttpActionResult get_Advance_Details_ByID(string ID)
        {

            DataTable dt = GITAPI.dbFunctions.getTable("select EM.emp_name,AE_Emp_Code,AE_Amount,AE_Remark,AE_Created_Date,AE_AD_Status,AE_NoOfMonth,AE_Category,AE_No_of_InstallmentPayment,AE_Advance_ID,NoOfMonth,(select sum(AE_NoOfMonth) from Advance_Entry_Details   where AE_Advance_ID='"+ID+"') as Total_NoOfMonth from Advance_Entry_Details left join Advance_Entry on  Emp_code=AE_Emp_Code left join Employee_Details EM on EM.emp_code=AE_Emp_Code where AE_Advance_ID='" + ID+"'");
            //string data = GITAPI.dbFunctions.GetJSONString(dt);
            return Ok(dt);

        }


        [HttpGet]
        public string get_DB_Attendance_Summary(string Date, string Type,string branch, string Company, string Category)
        {
            string cte = GetDashboardBaseCte(Date, branch, Category);
            string filter = "";
            string t = (Type ?? "").Trim().ToLower();
            if (t == "p")
            {
                filter = " WHERE IsPresent = 1 ";
            }
            else if (t == "a")
            {
                filter = " WHERE IsAbsent = 1 ";
            }
            else if (t == "l")
            {
                filter = " WHERE IsLeave = 1 ";
            }
            else if (t == "od")
            {
                filter = " WHERE IsOD = 1 ";
            }
            else if (t == "weekoff")
            {
                filter = " WHERE IsWeekOff = 1 ";
            }
            else if (t == "single_punch" || t == "singlepunch" || t == "sp")
            {
                filter = " WHERE IsSinglePunch = 1 ";
            }
            // If "all" or anything else, no filter (returns all employees in BaseData)

            string query = cte + @"
SELECT 
    Code,
    Name,
    Department,
    Branch,
    Designation,
    Contact_No,
    Status,
    Actual_Punch_In as Intime,
    Actual_Punch_Out as Outtime,
    Shift_ID,
    Shift_Name,
    Attendance_Date
FROM BaseData " + filter + " ORDER BY Code ASC";

            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;
        }

        [HttpGet]
        public string Get_Late_Comers_summary(string Date, string Type,string branch, string Company,string Category)
        {
            string cte = GetDashboardBaseCte(Date, branch, Category);
            string query = cte + @"
SELECT 
    Code,
    Name,
    Department,
    Branch,
    Designation,
    Contact_No,
    Shift_ID,
    Shift_Name,
    Shift_In_Time,
    Actual_Punch_In,
    Late_Minutes,
    Attendance_Date,
    Status
FROM BaseData
WHERE Late_Minutes > 0
ORDER BY Code ASC";

            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;
        }

        [HttpGet]
        public string Get_Early_Leavers_summary(string Date, string Type,string branch, string Company,string Category)
        {
            string cte = GetDashboardBaseCte(Date, branch, Category);
            string query = cte + @"
SELECT 
    Code,
    Name,
    Department,
    Branch,
    Designation,
    Contact_No,
    Shift_ID,
    Shift_Name,
    Shift_In_Time,
    Shift_Out_Time,
    Shift_Hours,
    Actual_Punch_In,
    Actual_Punch_Out,
    Early_Minutes,
    Attendance_Date,
    Status
FROM BaseData
WHERE Early_Minutes > 0
ORDER BY Code ASC";

            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;
        }

        [HttpGet]
        public string Get_Overtime_summary(string Date, string Type, string branch, string Company, string Category)
        {
            string cte = GetDashboardBaseCte(Date, branch, Category);
            string query = cte + @"
SELECT 
    Code,
    Name,
    Department,
    Branch,
    Designation,
    Contact_No,
    Shift_ID,
    Shift_Name,
    Shift_In_Time,
    Shift_Out_Time,
    Shift_Hours,
    Actual_Punch_In,
    Actual_Punch_Out,
    OT_Minutes,
    RIGHT('0' + CAST(OT_Minutes / 60 AS VARCHAR(5)), 2) + ':' + RIGHT('0' + CAST(OT_Minutes % 60 AS VARCHAR(2)), 2) AS OT_Hours,
    Attendance_Date,
    Status
FROM BaseData
WHERE OT_Minutes > 0
ORDER BY Code ASC";

            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;
        }

        [HttpGet]
        public string Get_WeekOff_summary(string Date, string Type,string branch, string Company, string Category)
        {
            string cte = GetDashboardBaseCte(Date, branch, Category);
            string query = cte + @"
SELECT 
    Code,
    Name,
    Department,
    Branch,
    Designation,
    Contact_No,
    Emp_WeekOff as Assigned_WeekOff,
    Shift_ID,
    Shift_Name,
    Actual_Punch_In as Intime,
    Actual_Punch_Out as Outtime,
    Attendance_Date,
    Status
FROM BaseData
WHERE IsWeekOff = 1
ORDER BY Code ASC";

            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;
        }


        [HttpGet]
        public string get_Employee_Calaender(string Date, string Employee_Code, string Company)
        {

            DateTime firstday = DateTime.Parse(Date); // Example date
            firstday = new DateTime(firstday.Year, firstday.Month, 1);
            string From = firstday.ToString("yyyy-MM-dd");
            //DateTime lastDay = DateTime.Parse(To); // Example date
            DateTime lastDay = firstday.AddMonths(1).AddDays(-1);
            string To = lastDay.ToString("yyyy-MM-dd");

            string condi = "";
            if (Employee_Code.ToLower() != "all")
            {
                condi += " and  emp_code='" + Employee_Code + "'";
            }
            condi += " and  e.emp_status='Active' ";
            string q = " SELECT isnull(am_work_min,0) as Minutes,cast(dbo.Date_(Date1) as varchar(6)) as Date, " +
                " am_punches as Punches,ISNULL(am_status,'A') as Status " +
                " FROM DateSequence_('" + DateTime.Parse(From).ToString("yyyyMMdd") + "', '" + DateTime.Parse(To).ToString("yyyyMMdd") + "') d " +
                " CROSS JOIN Employee_Details e" +
                " LEFT JOIN Attendance_Master am ON am.am_empid=e.emp_id AND am.am_date=d.Date1 " +
                " WHERE 0=0 " + condi;
            DataTable dt = GITAPI.dbFunctions.getTable(q);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }

        [HttpGet]
        public string get_Employee_Card(string Employee_Code, string Company)
        {
            string condi = "";
            if (Employee_Code.ToLower() != "all")
            {
                condi += " and  emp_code='" + Employee_Code + "'";
            }
            string q = " SELECT emp_code as Code,emp_name as Name,emp_designation as Designation, " +
                " emp_department as Department,emp_contact_no as Contact_No " +
                " FROM Employee_Details  WHERE 0=0 "+ condi;
            DataTable dt = GITAPI.dbFunctions.getTable(q);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }


        [HttpGet]
        public string get_Calculate_HR_Details(string Fixed_Salary, string Category, string Company)
        {

            string q = "DECLARE @FixedSalary DECIMAL(18,2) = '" + Fixed_Salary + "' " +
                        "SELECT " +
                        "CAST((@FixedSalary * SP_Basic / 100) AS DECIMAL(18,2)) AS BasicSalary, " +
                        "CAST((@FixedSalary * SP_DA / 100) AS DECIMAL(18,2)) AS DA, " +
                        "CAST((@FixedSalary * SP_HRA / 100) AS DECIMAL(18,2)) AS HRA, " +
                        "CAST((@FixedSalary * SP_Conveyance / 100) AS DECIMAL(18,2)) AS Conveyance_Amount, " +
                        "CAST((@FixedSalary * SP_Medical / 100) AS DECIMAL(18,2)) AS Medical_Amount, " +
                        "CAST((@FixedSalary * SP_Special / 100) AS DECIMAL(18,2)) AS Special_Amount, " +
                        "CAST(CASE WHEN (@FixedSalary * SP_PF / 100) > 1800 THEN 1800 ELSE (@FixedSalary * SP_PF / 100) END AS DECIMAL(18,2)) AS PFDeduction, " +
                        "CAST(CASE WHEN @FixedSalary < 20000 THEN (@FixedSalary * SP_ESI / 100) ELSE 0 END AS DECIMAL(18,2)) AS ESIDeduction, " +
                        "CAST((@FixedSalary * SP_F_Deduct / 100) AS DECIMAL(18,2)) AS FoodDeduction, " +
                        "CAST((@FixedSalary * SP_Gross_Salary / 100) AS DECIMAL(18,2)) AS GrossSalary, " +
                        "CAST((@FixedSalary * SP_consolidate / 100) AS DECIMAL(18,2)) AS Consolidate, " +
"CAST((@FixedSalary * SP_OTI / 100) AS DECIMAL(18,2)) AS OTI, " +
"CAST((@FixedSalary * SP_Special_Allovence / 100) AS DECIMAL(18,2)) AS SpecialAllowance, " +
"CAST((@FixedSalary * SP_LTA / 100) AS DECIMAL(18,2)) AS LTA, " +

"CAST((@FixedSalary * SP_Deducted / 100) AS DECIMAL(18,2)) AS Deducted, " +
"CAST((@FixedSalary * SP_General_Advance / 100) AS DECIMAL(18,2)) AS GeneralAdvance, " +
"CAST((@FixedSalary * SP_Laber_Wellfare / 100) AS DECIMAL(18,2)) AS LaberWellfare, " +
"CAST((@FixedSalary * SP_Professional_Tax / 100) AS DECIMAL(18,2)) AS ProfessionalTax, " +
"CAST((@FixedSalary * SP_Loans / 100) AS DECIMAL(18,2)) AS Loans " +
                        "FROM Salary_Percentage where sp_status ='A' and sp_category='" +Category+"' ";


            DataTable dt = GITAPI.dbFunctions.getTable(q);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }



        [HttpGet]
        public string get_Daily_Attedance_Details(string Date, string branch, string Department, string Shift, string isweek, string Company, string Type = "0", string punchType = "All")
        {
            string condi = "";
            if (Department.ToLower() != "all")
            {
                condi += " and  emp_department='" + Department + "'";
            }
            if (branch != "0")
            {
                condi += " and emp_branch='" + branch + "'";
            }
            if (!string.IsNullOrEmpty(Type) && Type != "0" && Type.ToLower() != "all")
            {
                condi += " and emp_type='" + Type + "'";
            }
            if (!string.IsNullOrEmpty(punchType) && (punchType.ToLower() == "single_punch" || punchType.ToLower() == "sp"))
            {
                condi += @" and (
                    (LTRIM(RTRIM(ISNULL(am_intime, ''))) NOT IN ('', '0', '-') and LTRIM(RTRIM(ISNULL(am_outtime, ''))) IN ('', '0', '-'))
                    or
                    (LTRIM(RTRIM(ISNULL(am_outtime, ''))) NOT IN ('', '0', '-') and LTRIM(RTRIM(ISNULL(am_intime, ''))) IN ('', '0', '-'))
                )";
            }
            else if (!string.IsNullOrEmpty(punchType) && punchType.ToLower() == "in_only")
            {
                condi += @" and (LTRIM(RTRIM(ISNULL(am_intime, ''))) NOT IN ('', '0', '-') and LTRIM(RTRIM(ISNULL(am_outtime, ''))) IN ('', '0', '-'))";
            }
            else if (!string.IsNullOrEmpty(punchType) && punchType.ToLower() == "out_only")
            {
                condi += @" and (LTRIM(RTRIM(ISNULL(am_outtime, ''))) NOT IN ('', '0', '-') and LTRIM(RTRIM(ISNULL(am_intime, ''))) IN ('', '0', '-'))";
            }
            //if (Shift.ToLower() != "all")
            //{
            //    condi += " and  emp_status='" + Status + "'";
            //}
            string targetDate = DateTime.Parse(Date).ToString("yyyy-MM-dd");
            string weekend_query = "";
            if(isweek=="Yes")
            {
                // weekend_query = " case when DATENAME(weekday, isnull(am_date, '" + DateTime.Parse(Date).ToString("yyyyMMdd") + "'))='Sunday' then 'W' else isnull(am_status,'A') end as Status,";
                weekend_query = " CASE WHEN ds.HasP = 1 AND ds.HasHalfLeave = 1 THEN 'HF/P' WHEN am_Weekoff = 'WeekOff' OR am_status='WOFF' OR (Emp_WeekOff IS NOT NULL AND DATENAME(WEEKDAY, @TargetDate) = Emp_WeekOff)   THEN 'WOFF' ELSE isnull(am_status,'A') END as Status,";
            }
            else
            {
                weekend_query = " CASE WHEN ds.HasP = 1 AND ds.HasHalfLeave = 1 THEN 'HF/P' ELSE isnull(am_status,'A') END as Status,";
            }
            string query = " DECLARE @TargetDate DATE = '" + targetDate + "', @NextDate DATE = DATEADD(DAY, 1, '" + targetDate + "'); " +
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
                " select cast((isnull(am_work_min,0)/60) as int) AS Hours,am_intime,am_outtime, " +
                " cast((isnull(am_work_min,0) % 60) as int) AS Minutes,emp_department as Department,emp_designation as Designation,CASE       WHEN am_shiftid IS NOT NULL THEN SMA.sh_shift  WHEN SWU_SME.sh_shift IS NOT NULL THEN  SWU_SME.sh_shift     ELSE SME.sh_shift   END AS Sh_shift, " +
                " "+weekend_query+"am_work_min as am_work_min, Employee_Details.*, am.*, " +
               // "    CASE       WHEN LOWER(emp_category) = 'general'       THEN           RIGHT('0' + CAST(               CASE WHEN ISNULL(am_work_min,0) > 510                    THEN (am_work_min-510)/60                    ELSE 0 END AS VARCHAR(10)),2)           + ':' +           RIGHT('0' + CAST(               CASE WHEN ISNULL(am_work_min,0) > 510                    THEN (am_work_min-510)%60                    ELSE 0 END AS VARCHAR(10)),2)      ELSE           RIGHT('0' + CAST(               CASE WHEN ISNULL(am_work_min,0) > 480                    THEN (am_work_min-480)/60                    ELSE 0 END AS VARCHAR(10)),2)           + ':' +           RIGHT('0' + CAST(               CASE WHEN ISNULL(am_work_min,0) > 480                    THEN (am_work_min-480)%60                    ELSE 0 END AS VARCHAR(10)),2)   END AS OverTime " +
               "CASE WHEN ISNULL(am_work_min, 0) > ((CASE WHEN (UPPER(ISNULL(emp_type, '')) IN ('CL', 'CONTRACT LABOUR') OR (LEN(LTRIM(RTRIM(ISNULL(emp_mc_code, '')))) = 6 AND emp_mc_code NOT LIKE '%[^0-9]%')) THEN 720 WHEN LOWER(ISNULL(emp_category, '')) = 'general' THEN 510 ELSE 480 END) + CASE WHEN ISNULL(COALESCE(SMA.Sh_OT_GraceTime, SME.Sh_OT_GraceTime), 0) > 0 THEN ISNULL(COALESCE(SMA.Sh_OT_GraceTime, SME.Sh_OT_GraceTime), 0) ELSE 0 END) THEN RIGHT('00' + CAST(CAST((am_work_min - ((CASE WHEN (UPPER(ISNULL(emp_type, '')) IN ('CL', 'CONTRACT LABOUR') OR (LEN(LTRIM(RTRIM(ISNULL(emp_mc_code, '')))) = 6 AND emp_mc_code NOT LIKE '%[^0-9]%')) THEN 720 WHEN LOWER(ISNULL(emp_category, '')) = 'general' THEN 510 ELSE 480 END) + CASE WHEN ISNULL(COALESCE(SMA.Sh_OT_GraceTime, SME.Sh_OT_GraceTime), 0) > 0 THEN ISNULL(COALESCE(SMA.Sh_OT_GraceTime, SME.Sh_OT_GraceTime), 0) ELSE 0 END)) / 60 AS INT) AS VARCHAR(10)), 2) + ':' + RIGHT('00' + CAST(CAST((am_work_min - ((CASE WHEN (UPPER(ISNULL(emp_type, '')) IN ('CL', 'CONTRACT LABOUR') OR (LEN(LTRIM(RTRIM(ISNULL(emp_mc_code, '')))) = 6 AND emp_mc_code NOT LIKE '%[^0-9]%')) THEN 720 WHEN LOWER(ISNULL(emp_category, '')) = 'general' THEN 510 ELSE 480 END) + CASE WHEN ISNULL(COALESCE(SMA.Sh_OT_GraceTime, SME.Sh_OT_GraceTime), 0) > 0 THEN ISNULL(COALESCE(SMA.Sh_OT_GraceTime, SME.Sh_OT_GraceTime), 0) ELSE 0 END)) % 60 AS INT) AS VARCHAR(10)), 2) ELSE '00:00' END AS OverTime "+
                " from Employee_Details " +
                " left outer join RankedAM am on am.am_empid=emp_id and am.rn=1 " +
                " left outer join DailySummary ds on ds.am_empid=emp_id " +
                "LEFT JOIN Shift_Master SMA  ON SMA.sh_id = am_shiftid " +
                "Left JOIN shift_weekoff_details SWU ON SWU.SD_Emp_mc_code = emp_mc_code and @TargetDate between CONVERT(date, SWU.SD_From_Date) AND CONVERT(date, SWU.SD_To_Date)  and SWU.SD_Status='A'" +
                "LEFT JOIN Shift_Master SWU_SME ON SWU_SME.sh_id = SWU.SD_Shift_ID " +
                "LEFT JOIN Shift_Master SME ON SME.sh_id = emp_shift" +
                " where emp_status='Active' "+ condi+" order by emp_code asc";
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }



        [HttpGet]
        public string Update_Data_Week_Off(string empid, string Code, string Date, string Status, string username, string Company)
        {

            JObject ob = new JObject();
            ob["Branch"] = Company.Replace("_","");
            ob["week_empid"] = empid;
            ob["week_empcode"] = Code;
            ob["week_date"] = Date;
            ob["week_status"] = Status;
            ob["week_createdby"] = username;
            ob["week_delby"] = username;
            ob["Table_Name"] = "weekoff_entry";
            ob["ColumnPerfix"] = "week_";
            string Result = Post_week_off(ob);
            return Result;

        }

        [HttpPost]
        public string Post_week_off(JObject jsonData)
        {
            dynamic json = jsonData;
            string Company = isnull(json.Company, "");
            string Table_Name = isnull(json.Table_Name, "");
            string ID = isnull(json.ID, "0");
            string User = isnull(json.Created_by, "");
            string ColumnPerfix = isnull(json.ColumnPerfix, "");
            string Date = isnull(json.week_date, "");
            string EmpCode = isnull(json.week_empid, "");
            string Status = isnull(json.week_status, "");
            string Branch = isnull(json.Branch, "1");
            string rec_mode = isnull(json.rec_mode, "Manual");
            string Query = "";
            Boolean isIDn = false;

            DataTable dt = GITAPI.dbFunctions.getTable("SELECT  * FROM  information_schema.columns where table_name='" + Table_Name + "'");

            DataTable dc = GITAPI.dbFunctions.getTable("SELECT * FROM sys.identity_columns WHERE OBJECT_NAME(object_id) = '" + Table_Name + "'");
            int l = 0;
            if (dc.Rows.Count > 0)
            {
                isIDn = true;
                l = 1;
            }

            string q = "SELECT week_id FROM " + Table_Name + " WHERE week_empid='" + EmpCode + "' AND week_date='" + Date + "' ";

            DataTable dv = GITAPI.dbFunctions.getTable(q);
            if (dv.Rows.Count > 0)
            {
                ID = dv.Rows[0][0].ToString();
            }
            else
            {
                if (Status == "A")
                {
                    return "True";
                }
            }

            SqlConnection con = new SqlConnection(GITAPI.dbFunctions.connectionstring);

            try
            {
                con.Open();
                SqlCommand com = new SqlCommand();
                com.Connection = con;
                com.CommandType = CommandType.Text;
                if (ID == "0")
                {

                    if (isIDn == false)
                    {
                        DataTable dd = GITAPI.dbFunctions.getTable("select isnull(max(" + dt.Rows[0]["Column_Name"].ToString() + "),0)+1 from " + Table_Name);
                        if (dd.Rows.Count > 0)
                        {
                            json[dt.Rows[0]["Column_Name"].ToString()] = dd.Rows[0][0].ToString();
                            ID = dd.Rows[0][0].ToString();
                        }
                    }

                    Query += "insert into " + Table_Name + " (";

                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {

                        Query += dt.Rows[i]["Column_Name"].ToString() + ",";

                    }
                    Query += dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "";

                    Query += ") Values ( ";


                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {

                        Query += "@" + dt.Rows[i]["Column_Name"].ToString() + ",";

                    }
                    Query += "@" + dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "";

                    Query += " )";


                    com.CommandText = Query;


                }
                else
                {
                    Query = "";
                    Query += "update  " + Table_Name + " Set ";

                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {
                        string col = dt.Rows[i]["Column_Name"].ToString();
                        if (col.ToLower().Equals(ColumnPerfix + "createddate") ||
                            col.ToLower().Equals(ColumnPerfix + "createdby"))
                        { }
                        else
                        {
                            Query += dt.Rows[i]["Column_Name"].ToString() + "=@" + dt.Rows[i]["Column_Name"].ToString() + ", ";
                        }

                    }


                    Query += dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "=@" + dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + " ";

                    Query += "where  " + dt.Rows[0]["Column_Name"].ToString() + "=@" + dt.Rows[0]["Column_Name"].ToString() + " ";


                    com.CommandText = Query;
                    if (l == 1)
                    {
                        com.Parameters.Add("@" + dt.Rows[0]["Column_Name"].ToString(), SqlDbType.VarChar).Value = ID;
                    }
                }

                //com.Parameters.Add("@week_id", SqlDbType.VarChar).Value = ID;
                Query = "";
                for (int i = l; i < dt.Rows.Count; i++)
                {

                    string DF_value = "";
                    string Column_Type = dt.Rows[i]["Data_Type"].ToString().ToUpper();
                    string TB_DF_value = dt.Rows[i]["Column_Default"].ToString().ToUpper();
                    TB_DF_value = TB_DF_value.Replace("'", "").Replace("(", "").Replace(")", "");
                    if (Column_Type.Equals("VARCHAR") || Column_Type.Equals("NVARCHAR") || Column_Type.Equals("CHAR") || Column_Type.Equals("NCHAR"))
                    {
                        DF_value = "";

                    }

                    else if (Column_Type.Equals("DECIMAL") || Column_Type.Equals("FLOAT") || Column_Type.Equals("NUMERIC"))
                    {
                        DF_value = "0";

                    }
                    else
                        DF_value = "";

                    if (TB_DF_value != "")
                        DF_value = TB_DF_value;


                    string Column = dt.Rows[i]["Column_Name"].ToString();
                   
                    if (Column.ToLower().Equals(ColumnPerfix + "createddate"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = GITAPI.dbFunctions.getdate();
                    }
                    else if (Column.ToLower().Equals(ColumnPerfix + "createdby"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = User;

                    }
                    else if (Column.ToLower().Equals("rec_mode"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = rec_mode;

                    }
                    else
                    {
                        if (Column_Type.Equals("NVARCHAR"))
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.NVarChar).Value = isnull(json[Column], DF_value);
                        }
                        else
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = isnull(json[Column], DF_value);
                        }
                    }
                }
                com.ExecuteNonQuery();
                com.Connection.Close();

                Query = "select 1 from Attendance_Master where am_empid='" + EmpCode + "' and isnull(am_intime,'')='' and convert(varchar,am_date,112)='" + DateTime.Parse(Date).ToString("yyyyMMdd") + "'";
                DataTable is_exists = GITAPI.dbFunctions.getTable(Query);
                if (is_exists.Rows.Count == 0)
                {
                    Update_Data_Attendance(isnull(json.week_empcode, ""), Date, "W", Company);
                }
                //Acc_Data.Attandance_Update(DateTime.Parse(Date).ToString("yyyyMMdd"), EmpCode, Branch, Status);

                return "True";
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
        }


        [HttpGet]
        public string Update_Data_Attendance(string Code, string Date, string Status, string Company)
        {
            
            JObject ob = new JObject();
            ob["dl_userid"] = Code;
            ob["dl_logdate"] = Date;
            ob["Date"] = Date;
            ob["Leave_Type"] = Status;
            ob["rec_mode"] = "Manual";
            ob["Table_Name"] = "Device_Logs";
            ob["ColumnPerfix"] = "dl_";
            string Result = Post_Manual_Entry1(ob);
            return Result;

        }

        [HttpPost]
        public string Post_Device_Logs_Entry(JObject jsonData)
        {
            SqlConnection con = null;
            try
            {
                dynamic json = jsonData;
                string Company = isnull(json.Company, "");
                string Table_Name = isnull(json.Table_Name, "");
                string ID = isnull(json.ID, "0");
                string User = isnull(json.Created_by, "");
                string ColumnPerfix = isnull(json.ColumnPerfix, "");
                string Date = isnull(json.dl_logdate, "");
                string EmpCode = isnull(json.dl_userid, "");
                string Status = isnull(json.Leave_Type, "");
                string dl_status = isnull(json.Status, "");
                string rec_mode = isnull(json.rec_mode, "Auto");
                string branch = isnull(json.dl_branch, "1");
                string Query = "";
                Boolean isIDn = false;

                DataTable dt = GITAPI.dbFunctions.getTable("SELECT  * FROM  information_schema.columns where table_name='" + Table_Name + "'");

                DataTable dc = GITAPI.dbFunctions.getTable("SELECT * FROM sys.identity_columns WHERE OBJECT_NAME(object_id) = '" + Table_Name + "'");
                int l = 0;
                if (dc.Rows.Count > 0)
                {
                    isIDn = true;
                    l = 1;
                }

                string q = "SELECT dl_id FROM " + Table_Name + " WHERE dl_userid='" + EmpCode + "' AND dl_logdate='" + Date + "' and dl_branch='" + branch + "'";

                DataTable dv = GITAPI.dbFunctions.getTable(q);
                if (dv.Rows.Count > 0)
                {
                    ID = dv.Rows[0][0].ToString();
                }

                con = new SqlConnection(GITAPI.dbFunctions.connectionstring);
                con.Open();

                using (SqlCommand com = new SqlCommand())
                {
                    com.Connection = con;
                    com.CommandType = CommandType.Text;

                    if (ID == "0")
                    {

                        if (isIDn == false)
                        {
                            DataTable dd = GITAPI.dbFunctions.getTable("select isnull(max(" + dt.Rows[0]["Column_Name"].ToString() + "),0)+1 from " + Table_Name);
                            if (dd.Rows.Count > 0)
                            {
                                json[dt.Rows[0]["Column_Name"].ToString()] = dd.Rows[0][0].ToString();
                                ID = dd.Rows[0][0].ToString();
                            }
                        }

                        Query += "insert into " + Table_Name + " (";

                        for (int i = l; i < dt.Rows.Count - 1; i++)
                        {

                            Query += dt.Rows[i]["Column_Name"].ToString() + ",";

                        }
                        Query += dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "";

                        Query += ") Values ( ";


                        for (int i = l; i < dt.Rows.Count - 1; i++)
                        {

                            Query += "@" + dt.Rows[i]["Column_Name"].ToString() + ",";

                        }
                        Query += "@" + dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "";

                        Query += " )";


                        com.CommandText = Query;


                    }
                    else
                    {
                        Query = "";
                        Query += "update  " + Table_Name + " Set ";

                        for (int i = l; i < dt.Rows.Count - 1; i++)
                        {
                            string col = dt.Rows[i]["Column_Name"].ToString();
                            if (col.ToLower().Equals(ColumnPerfix + "created_date") ||
                                col.ToLower().Equals(ColumnPerfix + "created_by"))
                            { }
                            else
                            {
                                Query += dt.Rows[i]["Column_Name"].ToString() + "=@" + dt.Rows[i]["Column_Name"].ToString() + ", ";
                            }

                        }


                        Query += dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "=@" + dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + " ";

                        Query += "where  " + dt.Rows[0]["Column_Name"].ToString() + "=@" + dt.Rows[0]["Column_Name"].ToString() + " ";


                        com.CommandText = Query;
                        if (l == 1)
                        {
                            com.Parameters.Add("@" + dt.Rows[0]["Column_Name"].ToString(), SqlDbType.VarChar).Value = isnull(json[dt.Rows[0]["Column_Name"].ToString()], "0");
                        }
                    }


                    Query = "";
                    for (int i = l; i < dt.Rows.Count; i++)
                    {

                        string DF_value = "";
                        string Column_Type = dt.Rows[i]["Data_Type"].ToString().ToUpper();
                        string TB_DF_value = dt.Rows[i]["Column_Default"].ToString().ToUpper();
                        TB_DF_value = TB_DF_value.Replace("'", "").Replace("(", "").Replace(")", "");
                        if (Column_Type.Equals("VARCHAR") || Column_Type.Equals("NVARCHAR") || Column_Type.Equals("CHAR") || Column_Type.Equals("NCHAR"))
                        {
                            DF_value = "";

                        }

                        else if (Column_Type.Equals("DECIMAL") || Column_Type.Equals("FLOAT") || Column_Type.Equals("NUMERIC"))
                        {
                            DF_value = "0";

                        }
                        else
                            DF_value = "";

                        if (TB_DF_value != "")
                            DF_value = TB_DF_value;


                        string Column = dt.Rows[i]["Column_Name"].ToString();
                        if (Column.ToLower().Equals(ColumnPerfix + "id"))
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = ID;
                        }
                        else if (Column.ToLower().Equals(ColumnPerfix + "createddate"))
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = GITAPI.dbFunctions.getdate();

                        }
                        else if (Column.ToLower().Equals(ColumnPerfix + "logdate"))
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = Date;
                        }
                        else if (Column.ToLower().Equals(ColumnPerfix + "satus"))
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = "A";
                        }

                        else if (Column.ToLower().Equals(ColumnPerfix + "created_by"))
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = User;

                        }
                        else if (Column.ToLower().Equals("rec_mode"))
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = rec_mode;

                        }
                        else
                        {
                            if (Column_Type.Equals("NVARCHAR"))
                            {
                                com.Parameters.Add("@" + Column, SqlDbType.NVarChar).Value = isnull(json[Column], DF_value);
                            }
                            else
                            {
                                com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = isnull(json[Column], DF_value);
                            }
                        }


                    }
                    com.ExecuteNonQuery();
                }

                Acc_Data.Attandance_Update(DateTime.Parse(Date).ToString("yyyyMMdd"), EmpCode, dl_status, branch, "P");

                return "True";
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            finally
            {
                // CRITICAL: Always close and dispose connection
                if (con != null)
                {
                    try
                    {
                        if (con.State == ConnectionState.Open)
                        {
                            con.Close();
                        }
                        con.Dispose();
                    }
                    catch
                    {
                        // Suppress disposal errors
                    }
                }
            }
        }

        [HttpPost]
        public  string Post_Manual_Entry(JObject jsonData)
        {
            dynamic json = jsonData;
            string Intime = isnull(json.Intime, "");
            string Outtime = isnull(json.Outtime, "");
            string NightShift = isnull(json.nightshift, "");
            string Date = isnull(json.Date, "");
            string query = "delete from device_logs where rec_mode='Manual' and dl_userid='" + isnull(json.dl_userid, "0") + "' and convert(varchar,dl_logdate,112)='" + DateTime.Parse(Date).ToString("yyyyMMdd") + "'";
            GITAPI.dbFunctions.getTable(query);
            if(NightShift=="True" && !string.IsNullOrEmpty(Intime) && !string.IsNullOrEmpty(Outtime))
            {
                JObject jsonIn = (JObject)jsonData.DeepClone();
                JObject jsonOut = (JObject)jsonData.DeepClone();

                jsonIn["dl_logdate"] = DateTime.Parse(Date)
    .AddDays(-1)
    .ToString("yyyy-MM-dd") + " " + Intime;
                jsonIn["Status"]= "IN";
                jsonIn["rec_mode"] = "Manual";
                jsonOut["rec_mode"] = "Manual";
                jsonOut["dl_logdate"] = Date + " " + Outtime;
                jsonOut["Status"]= "OUT";
                Post_Device_Logs_Entry(jsonIn);
                Post_Device_Logs_Entry(jsonOut);
            }
            if (NightShift=="False" && !string.IsNullOrEmpty(Intime) && !string.IsNullOrEmpty(Outtime))
            {
                // If both Intime and Outtime are present, call twice with different Date values
                JObject jsonIn = (JObject)jsonData.DeepClone();
                JObject jsonOut = (JObject)jsonData.DeepClone();
                jsonIn["Status"] = "IN";
                jsonIn["rec_mode"] = "Manual";
                jsonOut["rec_mode"] = "Manual";
                jsonIn["dl_logdate"] = Date + " " + Intime;
                jsonOut["dl_logdate"] = Date + " " + Outtime;
                jsonOut["Status"] = "OUT";
                jsonOut["Date"] = Date + " " + Outtime;

                Post_Device_Logs_Entry(jsonIn);
                Post_Device_Logs_Entry(jsonOut);

                return "True";
            }
            else if (!string.IsNullOrEmpty(Intime) && NightShift=="False")
            {
                jsonData["Status"] = "IN";
                jsonData["dl_logdate"] = Date + " " + Intime;
                Post_Device_Logs_Entry(jsonData);
            }
            else if (!string.IsNullOrEmpty(Intime) && NightShift=="True")
            {
                jsonData["Status"] = "IN";
                jsonData["dl_logdate"] = DateTime.Parse(Date)
    .AddDays(-1)
    .ToString("yyyy-MM-dd") + " " + Intime;
                Post_Device_Logs_Entry(jsonData);
            }
            else if (!string.IsNullOrEmpty(Outtime))
            {
                jsonData["Status"] = "OUT";
                jsonData["dl_logdate"] = Date + " " + Outtime;
                Post_Device_Logs_Entry(jsonData);
            }
            else
            {
                string Result = Post_Device_Logs_Entry(jsonData);
                return Result;
            }

            return "True";
        }

        [HttpPost]
        public string Post_Manual_OT(JObject jsonData)
        {
            dynamic json = jsonData;
            string EmpCode = isnull(json.Emp_Code, isnull(json.dl_userid, ""));
            string Date = isnull(json.Date, "");
            string OverTime = isnull(json.OverTime, isnull(json.OT_Time, "00:00"));

            if (string.IsNullOrEmpty(EmpCode) || string.IsNullOrEmpty(Date))
            {
                return "Invalid parameters";
            }

            string[] formats =
 {
    "dd/MM/yyyy",
    "yyyy-MM-dd",
    "dd-MM-yyyy"
};

            DateTime parsedDate;

            if (!DateTime.TryParseExact(
                Date,
                formats,
                CultureInfo.InvariantCulture,
                DateTimeStyles.None,
                out parsedDate))
            {
                return "Invalid date format";
            }
            string dateStr = parsedDate.ToString("yyyyMMdd");

            double otMinutes = 0;
            double otHours = 0;

            if (OverTime.Contains(":"))
            {
                string[] parts = OverTime.Split(':');
                double h = 0, m = 0;
                double.TryParse(parts[0], out h);
                if (parts.Length > 1) double.TryParse(parts[1], out m);
                otMinutes = (h * 60) + m;
                otHours = otMinutes / 60.0;
            }
            else
            {
                double val = 0;
                double.TryParse(OverTime, out val);
                if (val > 24)
                {
                    otMinutes = val;
                    otHours = val / 60.0;
                }
                else
                {
                    otHours = val;
                    otMinutes = val * 60.0;
                }
            }

            DataTable dtEmp = GITAPI.dbFunctions.getTable("SELECT emp_id FROM Employee_Details WHERE emp_code='" + EmpCode + "' OR emp_mc_code='" + EmpCode + "'");
            string empId = dtEmp.Rows.Count > 0 ? dtEmp.Rows[0]["emp_id"].ToString() : "0";

            DataTable dtAtt = GITAPI.dbFunctions.getTable("SELECT am_id FROM Attendance_Master WHERE (am_emp_code='" + EmpCode + "' OR am_empid='" + empId + "') AND CONVERT(VARCHAR, am_date, 112)='" + dateStr + "'");

            if (dtAtt.Rows.Count > 0)
            {
                string amId = dtAtt.Rows[0]["am_id"].ToString();
                string updateQuery = "UPDATE Attendance_Master SET am_ot_min = " + otMinutes.ToString("F2") + ", am_ot_hours = " + otHours.ToString("F2") + ", am_rec_type = 'Manual' WHERE am_id = '" + amId + "'";
                GITAPI.dbFunctions.getTable(updateQuery);
            }
            else
            {
                string insertQuery = "INSERT INTO Attendance_Master (am_emp_code, am_empid, am_date, am_ot_min, am_ot_hours, am_status, am_active_status, am_rec_type) VALUES ('" + EmpCode + "', '" + empId + "', '" + parsedDate.ToString("yyyy-MM-dd") + "', " + otMinutes.ToString("F2") + ", " + otHours.ToString("F2") + ", 'P', 'A', 'Manual')";
                GITAPI.dbFunctions.getTable(insertQuery);
            }

            return "True";
        }



        [HttpPost]
        public string Post_Manual_Entry1(JObject jsonData)
        {
            dynamic json = jsonData;
            string Company = isnull(json.Company, "");
            string Table_Name = isnull(json.Table_Name, "");
            string ID = isnull(json.ID, "0");
            string User = isnull(json.Created_by, "");
            string ColumnPerfix = isnull(json.ColumnPerfix, "");
            string Date = isnull(json.Date, "");
            string EmpCode = isnull(json.dl_userid, "");
            string Status = isnull(json.Leave_Type, "");
            string Branch = isnull(json.Branch, "1");
            string rec_mode = isnull(json.rec_mode, "Manual");
            string Query = "";
            Boolean isIDn = false;

            DataTable dt = GITAPI.dbFunctions.getTable("SELECT  * FROM  information_schema.columns where table_name='" + Table_Name + "'");

            DataTable dc = GITAPI.dbFunctions.getTable("SELECT * FROM sys.identity_columns WHERE OBJECT_NAME(object_id) = '" + Table_Name + "'");
            int l = 0;
            if (dc.Rows.Count > 0)
            {
                isIDn = true;
                l = 1;
            }

            string q = "SELECT dl_id FROM " + Table_Name + " WHERE dl_userid='"+EmpCode+"' AND dl_logdate='"+ Date + "' ";

            DataTable dv = GITAPI.dbFunctions.getTable(q);
            if (dv.Rows.Count > 0)
            {
                ID = dv.Rows[0][0].ToString();
            }

            SqlConnection con = new SqlConnection(GITAPI.dbFunctions.connectionstring);

            try
            {
                con.Open();
                SqlCommand com = new SqlCommand();
                com.Connection = con;
                com.CommandType = CommandType.Text;
                if (ID == "0")
                {

                    if (isIDn == false)
                    {
                        DataTable dd = GITAPI.dbFunctions.getTable("select isnull(max(" + dt.Rows[0]["Column_Name"].ToString() + "),0)+1 from " + Table_Name);
                        if (dd.Rows.Count > 0)
                        {
                            json[dt.Rows[0]["Column_Name"].ToString()] = dd.Rows[0][0].ToString();
                            ID = dd.Rows[0][0].ToString();
                        }
                    }

                    Query += "insert into " + Table_Name + " (";

                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {

                        Query += dt.Rows[i]["Column_Name"].ToString() + ",";

                    }
                    Query += dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "";

                    Query += ") Values ( ";


                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {

                        Query += "@" + dt.Rows[i]["Column_Name"].ToString() + ",";

                    }
                    Query += "@" + dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "";

                    Query += " )";


                    com.CommandText = Query;


                }
                else
                {
                    Query = "";
                    Query += "update  " + Table_Name + " Set ";

                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {
                        string col = dt.Rows[i]["Column_Name"].ToString();
                        if (col.ToLower().Equals(ColumnPerfix + "created_date") ||
                            col.ToLower().Equals(ColumnPerfix + "created_by"))
                        { }
                        else
                        {
                            Query += dt.Rows[i]["Column_Name"].ToString() + "=@" + dt.Rows[i]["Column_Name"].ToString() + ", ";
                        }

                    }


                    Query += dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "=@" + dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + " ";

                    Query += "where  " + dt.Rows[0]["Column_Name"].ToString() + "=@" + dt.Rows[0]["Column_Name"].ToString() + " ";


                    com.CommandText = Query;
                    if (l == 1)
                    {
                        com.Parameters.Add("@" + dt.Rows[0]["Column_Name"].ToString(), SqlDbType.VarChar).Value = isnull(json[dt.Rows[0]["Column_Name"].ToString()], "0");
                    }
                }


                Query = "";
                for (int i = l; i < dt.Rows.Count; i++)
                {

                    string DF_value = "";
                    string Column_Type = dt.Rows[i]["Data_Type"].ToString().ToUpper();
                    string TB_DF_value = dt.Rows[i]["Column_Default"].ToString().ToUpper();
                    TB_DF_value = TB_DF_value.Replace("'", "").Replace("(", "").Replace(")", "");
                    if (Column_Type.Equals("VARCHAR") || Column_Type.Equals("NVARCHAR") || Column_Type.Equals("CHAR") || Column_Type.Equals("NCHAR"))
                    {
                        DF_value = "";

                    }

                    else if (Column_Type.Equals("DECIMAL") || Column_Type.Equals("FLOAT") || Column_Type.Equals("NUMERIC"))
                    {
                        DF_value = "0";

                    }
                    else
                        DF_value = "";

                    if (TB_DF_value != "")
                        DF_value = TB_DF_value;


                    string Column = dt.Rows[i]["Column_Name"].ToString();
                    if (Column.ToLower().Equals(ColumnPerfix + "id"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = ID;
                    }
                    else if (Column.ToLower().Equals(ColumnPerfix + "createddate"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = GITAPI.dbFunctions.getdate();

                    }
                    else if (Column.ToLower().Equals(ColumnPerfix + "logdate"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = Date;
                    }
                    else if (Column.ToLower().Equals(ColumnPerfix + "satus"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = "A";
                    }

                    else if (Column.ToLower().Equals(ColumnPerfix + "created_by"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = User;

                    }
                    else if (Column.ToLower().Equals("rec_mode"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = rec_mode;

                    }
                    else
                    {
                        if (Column_Type.Equals("NVARCHAR"))
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.NVarChar).Value = isnull(json[Column], DF_value);
                        }
                        else
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = isnull(json[Column], DF_value);
                        }
                    }


                }
                com.ExecuteNonQuery();
                com.Connection.Close();

                Acc_Data.Attandance_Update_old(DateTime.Parse(Date).ToString("yyyyMMdd"), EmpCode, Branch, Status);
                //Acc_Data.Attandance_Update(DateTime.Parse(Date).ToString("yyyyMMdd"), EmpCode, Branch, Status);

                return "True";
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
        }
        

        [HttpGet]
        public string get_Monthly_Attendance_Details(string Month, string From, string branch, string isweek, string Company, string Type = "0", string To = "", string Department = "All", string Shift = "All")
        {
            string condi = "";
            if (!string.IsNullOrEmpty(branch) && branch != "0")
            {
                condi += " and emp_branch=''" + branch + "''";
            }
            if (!string.IsNullOrEmpty(Type) && Type != "0" && Type.ToLower() != "all")
            {
                condi += " and emp_type=''" + Type + "''";
            }
            if (!string.IsNullOrEmpty(Department) && Department != "0" && Department.ToLower() != "all")
            {
                condi += " and emp_department=''" + Department + "''";
            }
            if (!string.IsNullOrEmpty(Shift) && Shift != "0" && Shift.ToLower() != "all")
            {
                condi += " and emp_shift=''" + Shift + "''";
            }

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
                DateTime firstday = DateTime.Parse(Month); // Example date
                firstday = new DateTime(firstday.Year, firstday.Month, 1);
                From = firstday.ToString("yyyy-MM-dd");
                DateTime lastDay = firstday.AddMonths(1).AddDays(-1);
                To = lastDay.ToString("yyyy-MM-dd");
            }

            string weekend_query = "";
            if (isweek == "Yes")
            {
                weekend_query = " CASE WHEN am.HasP = 1 AND am.HasHalfLeave = 1 THEN ''HF/P'' WHEN am.AnyStatus IS NOT NULL THEN am.AnyStatus WHEN am.am_Weekoff = ''WeekOff'' THEN ''WOFF'' WHEN (e.Emp_WeekOff IS NOT NULL AND DATENAME(WEEKDAY, d.Date1) = e.Emp_WeekOff) THEN ''WOFF'' ELSE ISNULL(''('' + FORMAT(CAST(am.am_intime AS datetime), ''hh:mm tt'') + '') ''+case when am.am_intime=am.am_outtime then '''' else ''-('' + FORMAT(CAST(am.am_outtime AS datetime), ''hh:mm tt'') + '')'' end, ISNULL(am.AnyStatus,''A'')) END ";
            }
            else
            {
                weekend_query = " CASE WHEN am.HasP = 1 AND am.HasHalfLeave = 1 THEN ''HF/P'' ELSE ISNULL(am.AnyStatus,''A'') END ";
            }

            string query = " DECLARE @cols AS NVARCHAR(MAX), @query AS NVARCHAR(MAX); " +
                " SELECT @cols = STUFF((SELECT ',' + QUOTENAME(Date1) FROM (SELECT DISTINCT FORMAT(Date1,'dd') AS Date1 " +
                " FROM DateSequence_('" + DateTime.Parse(From).ToString("yyyyMMdd") + "','" + DateTime.Parse(To).ToString("yyyyMMdd") + "') ) AS x ORDER BY Date1 FOR XML PATH(''), TYPE).value('.', 'NVARCHAR(MAX)'), 1, 1, ''); " +
                " IF @cols IS NULL OR @cols = '' BEGIN SELECT '' AS Code WHERE 1=0; RETURN; END " +
                " SET @query = N' WITH Dates AS ( " +
                "   SELECT Date1, FORMAT(Date1, ''dd'') AS DateDay, DATENAME(WEEKDAY, Date1) AS DayName " +
                "   FROM DateSequence_(''" + DateTime.Parse(From).ToString("yyyyMMdd") + "'', ''" + DateTime.Parse(To).ToString("yyyyMMdd") + "'') " +
                " ), " +
                " FilteredEmployees AS ( " +
                "   SELECT emp_id, emp_code, emp_mc_code, emp_name, emp_department, emp_designation, Emp_WeekOff, emp_status " +
                "   FROM Employee_Details " +
                "   WHERE 1=1 " + condi +
                " ), " +
                " DailyAM AS ( " +
                "   SELECT " +
                "     am_emp_code, " +
                "     CAST(am_date AS DATE) AS am_dt, " +
                "     MAX(CASE WHEN am_status = ''P'' THEN 1 ELSE 0 END) AS HasP, " +
                "     MAX(CASE WHEN am_leave_type = 0.5 THEN 1 ELSE 0 END) AS HasHalfLeave, " +
                "     MAX(am_status) AS AnyStatus, " +
                "     MAX(am_Weekoff) AS am_Weekoff, " +
                "     MAX(am_intime) AS am_intime, " +
                "     MAX(am_outtime) AS am_outtime, " +
                "     SUM(CASE WHEN am_status = ''CL'' THEN CASE WHEN ISNULL(am_leave_type, 0) > 0 THEN am_leave_type ELSE 1.0 END ELSE 0.0 END) AS CL_Val, " +
                "     SUM(CASE WHEN am_status = ''EL'' THEN CASE WHEN ISNULL(am_leave_type, 0) > 0 THEN am_leave_type ELSE 1.0 END ELSE 0.0 END) AS EL_Val " +
                "   FROM Attendance_Master WITH (NOLOCK) " +
                "   WHERE am_date >= ''" + DateTime.Parse(From).ToString("yyyyMMdd") + "'' AND am_date < ''" + DateTime.Parse(To).AddDays(1).ToString("yyyyMMdd") + "'' " +
                "     AND ISNULL(am_active_status, ''A'') = ''A'' " +
                "   GROUP BY am_emp_code, CAST(am_date AS DATE) " +
                " ), " +
                " BaseAttendance AS ( " +
                "   SELECT " +
                "     e.emp_code AS Code, " +
                "     e.emp_mc_code AS Code1, " +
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
                "     CASE WHEN am.am_Weekoff = ''WeekOff'' OR am.AnyStatus=''WOFF'' OR (ISNULL(am.AnyStatus, '''') NOT IN (''P'',''A'',''CL'',''EL'',''H'') AND ISNULL(am.HasP, 0) = 0 AND ISNULL(am.HasHalfLeave, 0) = 0 AND e.Emp_WeekOff IS NOT NULL AND d.DayName = e.Emp_WeekOff) THEN 1 ELSE 0 END AS IsWO, " +
                "     CASE WHEN ISNULL(am.AnyStatus, ''A'')=''COFF'' THEN 1 ELSE 0 END AS IsCOFF, " +
                "     CASE WHEN ISNULL(am.AnyStatus, ''A'')=''H'' THEN 1 ELSE 0 END AS IsH " +
                "   FROM Dates d " +
                "   CROSS JOIN FilteredEmployees e " +
                "   LEFT JOIN DailyAM am ON am.am_emp_code = e.emp_mc_code AND am.am_dt = d.Date1 " +
                "   WHERE (e.emp_status=''Active'' OR (e.emp_status=''InActive'' AND am.AnyStatus IN (''P'',''A'',''CL'',''EL''))) " +
                " ), " +
                " EmpSummary AS ( " +
                "   SELECT " +
                "     Code1, " +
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
                "   GROUP BY Code1 " +
                " ), " +
                " PivotedData AS ( " +
                "   SELECT Code, Code1, Name, Department, Designation, DailyStatus, DateDay " +
                "   FROM BaseAttendance " +
                " ) " +
                " SELECT p.Code, p.Code1, p.Name, p.Department, p.Designation, s.T, s.P, s.A, s.L AS L, s.CL, s.EL, s.OD, s.W_off, s.PHD, s.COFF, ' + @cols + ' " +
                " FROM PivotedData PIVOT ( MAX(DailyStatus) FOR DateDay IN (' + @cols + N') ) AS p " +
                " INNER JOIN EmpSummary s ON s.Code1 = p.Code1 " +
                " ORDER BY p.Code ASC; '; " +
                " EXEC sp_executesql @query; ";

            //string query = " DECLARE @cols AS NVARCHAR(MAX), " +
            //    " @query AS NVARCHAR(MAX); " +
            //    " select @cols = STUFF((SELECT ',' + QUOTENAME(Date1) from (select format(Date1,'dd') as Date1 " +
            //    " from DateSequence_('" + DateTime.Parse(From).ToString("yyyyMMdd") + "','" + DateTime.Parse(To).ToString("yyyyMMdd") + "') ) as x FOR XML PATH(''), TYPE).value('.', 'NVARCHAR(MAX)'), 1, 1, '') " +
            //    " SET @query = N' SELECT Code,Name,Department,Designation,T,P,A,L, ' + @cols + N'FROM ( " +
            //    " SELECT emp_code AS Code,emp_name AS Name,emp_department AS Department, emp_designation AS Designation, " +
            //    " isnull(am_status,''A'') AS Status, format(Date1,''dd'') AS Date1 FROM DateSequence_(''" + DateTime.Parse(From).ToString("yyyyMMdd") + "'', ''" + DateTime.Parse(To).ToString("yyyyMMdd") + "'') d " +
            //    " CROSS JOIN Employee_Details e LEFT JOIN Attendance_Master am ON am.am_empid=e.emp_id AND am.am_date = d.Date1 " +
            //    " WHERE e.emp_status=''Active'' ) x PIVOT ( MAX(Status) FOR Date1 IN (' + @cols + N') ) AS PivotTable " +
            //    " CROSS APPLY ( SELECT COUNT(d.Date1) AS T,SUM(CASE WHEN ISNULL(am.am_status, ''A'')=''P'' THEN 1 ELSE 0 END) AS P, " +
            //    " SUM(CASE WHEN ISNULL(am.am_status, ''A'')=''A'' THEN 1 ELSE 0 END) AS A, " +
            //    " SUM(CASE WHEN ISNULL(am.am_status, ''A'')=''L'' THEN 1 ELSE 0 END) AS L FROM DateSequence_(''" + DateTime.Parse(From).ToString("yyyyMMdd") + "'', ''" + DateTime.Parse(To).ToString("yyyyMMdd") + "'') d " +
            //    " CROSS JOIN Employee_Details e LEFT JOIN Attendance_Master am ON am.am_empid=e.emp_id AND am.am_date = d.Date1 " +
            //    " WHERE e.emp_status=''Active'' and emp_code = PivotTable.Code ) a' " +
            //    " EXEC sp_executesql @query ";
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string s = GITAPI.dbFunctions.GetJSONString(dt);
            return s;
        }


        [HttpGet]
        public string get_Week_Off_Details(string Month, string From, string branch, string Company,string Type)
        {
            string condi = "";
            if (branch != "0")
            {
                condi += " and emp_branch=''" + branch + "''";
            }
            if (!string.IsNullOrEmpty(Type) && Type != "0" && Type.ToLower() != "all")
            {
                condi += " and emp_type=''" + Type + "''";
            }

            DateTime firstday = DateTime.Parse(Month); // Example date
            firstday = new DateTime(firstday.Year, firstday.Month, 1);


            From = firstday.ToString("yyyy-MM-dd");


            //DateTime lastDay = DateTime.Parse(To); // Example date
            DateTime lastDay = firstday.AddMonths(1).AddDays(-1);

            string To = lastDay.ToString("yyyy-MM-dd");



            string query = " DECLARE @cols AS NVARCHAR(MAX), " +
                " @query AS NVARCHAR(MAX); " +
                " select @cols = STUFF((SELECT ',' + QUOTENAME(Date1) from (select format(Date1,'dd') as Date1 " +
                " from DateSequence_('" + DateTime.Parse(From).ToString("yyyyMMdd") + "','" + DateTime.Parse(To).ToString("yyyyMMdd") + "') ) as x FOR XML PATH(''), TYPE).value('.', 'NVARCHAR(MAX)'), 1, 1, '') " +
                " SET @query = N' SELECT empid,Code,Code1,Name,Department,Designation,T, ' + @cols + N'FROM ( " +
                " SELECT emp_id as empid,emp_mc_code AS Code1,emp_code AS Code,emp_name AS Name,emp_department AS Department, emp_designation AS Designation, " +
                " isnull(am.week_status, ''A'') AS Status, format(Date1,''dd'') AS Date1 " +
                " FROM DateSequence_(''" + DateTime.Parse(From).ToString("yyyyMMdd") + "'', ''" + DateTime.Parse(To).ToString("yyyyMMdd") + "'') d " +
                " CROSS JOIN Employee_Details e LEFT JOIN weekoff_entry am ON am.week_empid=e.emp_id AND am.week_date = d.Date1 " +
                " WHERE e.emp_status=''Active'' " + condi + ") x PIVOT ( MAX(Status) FOR Date1 IN (' + @cols + N') ) AS PivotTable " +
                " CROSS APPLY ( SELECT COUNT(d.Date1) AS T FROM DateSequence_(''" + DateTime.Parse(From).ToString("yyyyMMdd") + "'', ''" + DateTime.Parse(To).ToString("yyyyMMdd") + "'') d " +
                " CROSS JOIN Employee_Details e LEFT JOIN weekoff_entry am ON am.week_empid=e.emp_id AND am.week_date = d.Date1 " +
                " WHERE e.emp_status=''Active'' " + condi + " and emp_mc_code = PivotTable.Code ) a ORDER BY Code ASC' " +
                " EXEC sp_executesql @query ";
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string s = GITAPI.dbFunctions.GetJSONString(dt);
            return s;
        }



        [HttpGet]
        public string get_Employee_Punch_Details(string Date, string Employee_Code, string Company, string isweek, string branch)
        {
           // string condi = "";
            
            DateTime firstday = DateTime.Parse(Date); // Example date
            firstday = new DateTime(firstday.Year, firstday.Month, 1);


            string From = firstday.ToString("yyyy-MM-dd");


            //DateTime lastDay = DateTime.Parse(To); // Example date
            DateTime lastDay = firstday.AddMonths(1).AddDays(-1);

            string To = lastDay.ToString("yyyy-MM-dd");
            string condi = "";
            if (Employee_Code.ToLower() != "all")
            {
                condi += " and  emp_code='" + Employee_Code + "'";
            }
            if (branch != "0")
            {
                condi += " and emp_branch='" + branch + "'";
            }
            //if (Shift.ToLower() != "all")
            //{
            //    condi += " and  emp_status='" + Status + "'";
            //}
            string weekend_query = "";
            if(isweek=="Yes")
            {
                weekend_query = "case when DATENAME(weekday, d.Date1) = 'Sunday' and am_status is NULL then 'W' else isnull(am.am_status,'A') end ";
            }
            else
            {
                weekend_query = "isnull(am.am_status,'A') ";
            }
            string query = " select cast((isnull(am_work_min,0)/60) as int) AS Hours,am_intime,am_outtime, " +
                " cast((isnull(am_work_min,0) % 60) as int) AS Minutes,am_punches as Punches, " +
                " dbo.Date_(Date1) as Date,"+ weekend_query + "  as Status, * " +
                " FROM DateSequence_('" + DateTime.Parse(From).ToString("yyyyMMdd") + "', '" + DateTime.Parse(To).ToString("yyyyMMdd") + "') d " +
                " CROSS JOIN Employee_Details e LEFT JOIN Attendance_Master am ON am.am_empid=e.emp_id AND am.am_date=d.Date1 " +
                " WHERE e.emp_status='Active' " + condi + " order by convert(varchar,Date1,112) asc";
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }




        [HttpGet]
        //public string get_Additional_Salary_Details(string Month, string branch,string Type, string Company)
        public string get_Additional_Salary_Details(string Month, string branch,string Type, string Company = "")
        {
            string condi = "";
            if (branch != "0")
            {
                condi += " and emp_branch='" + branch + "'";
            }
            if (!string.IsNullOrEmpty(Type) && Type != "0" && Type.ToLower() != "all")
            {
                condi += " and emp_type='" + Type + "'";
            }

            string givenDate = DateTime.Parse(Month).ToString("yyyy-MM-dd");
            string query = " DECLARE @GivenDate DATE='" + givenDate + "' " +
                " ;WITH MonthlyData AS ( SELECT m.*, " +
                " m.ID AS NewID, " +
                " ROW_NUMBER() OVER (PARTITION BY m.emp_code ORDER BY m.ID DESC) AS rn FROM Monthly_Addon m " +
                " WHERE m.[Month] >= @GivenDate AND m.[Month] < DATEADD(DAY, 1, @GivenDate) ) " +
                " SELECT ISNULL(m.NewID, 0) AS ID,e.emp_code AS Code, e.emp_name AS Name,e.emp_department AS Department," +
                " e.emp_designation AS Designation, ISNULL(m.[Month], @GivenDate) AS Month," +
                " ISNULL(m.A_Incentive, 0) AS A_Incentive, ISNULL(m.A_Petrol_Allow, 0) AS A_Petrol_Allow, " +
                " ISNULL(m.A_Mobile_Allow, 0) AS A_Mobile_Allow, ISNULL(m.A_Att_Bonus, 0) AS A_Att_Bonus, " +
                " ISNULL(m.A_OT_Amount, 0) AS A_OT_Amount, ISNULL(m.A_Others, 0) AS A_Others, ISNULL(m.A_OP_Amount, 0) AS A_OP_Amount, " +
                " (ISNULL(m.A_Incentive, 0) + ISNULL(m.A_Att_Bonus, 0) + ISNULL(m.A_OT_Amount, 0) + ISNULL(m.A_Others, 0) + ISNULL(m.A_OP_Amount, 0)) AS Total_Addition, " +
                " ISNULL(m.D_Pro_Tax, 0) AS D_Pro_Tax, " +
                " ISNULL(m.D_Income_Tax, 0) AS D_Income_Tax, ISNULL(m.D_TDS, 0) AS D_TDS, ISNULL(m.D_Welfare, 0) AS D_Welfare, " +
                " ISNULL(m.D_Late_Min, 0) AS D_Late_Min, ISNULL(m.D_Advance, 0) AS D_Advance, ISNULL(m.D_Loan, 0) AS D_Loan, ISNULL(m.F_Deduct, 0) AS F_Deduct , " +
                " ISNULL(m.D_Others, 0) AS D_Others, ISNULL(m.D_ESI, 0) AS D_ESI, ISNULL(m.D_PF, 0) AS D_PF, " +
                " (ISNULL(m.D_Pro_Tax, 0) + ISNULL(m.D_Income_Tax, 0) + ISNULL(m.D_TDS, 0) + ISNULL(m.D_Welfare, 0) + ISNULL(m.D_Advance, 0) + ISNULL(m.D_Loan, 0) + ISNULL(m.D_Others, 0) + ISNULL(m.F_Deduct, 0) + ISNULL(m.D_Late_Min, 0) + ISNULL(m.D_ESI, 0) + ISNULL(m.D_PF, 0)) AS Total_Deduction, " +
                " ISNULL(m.Created_by, '') AS Created_by, ISNULL(m.Created_Date, '') AS Created_Date, " +
                " ISNULL(m.Status, 'A') AS Status FROM Employee_Details e LEFT JOIN MonthlyData m ON m.emp_code = e.emp_code AND m.rn=1 " + " WHERE e.emp_status='Active' and e.emp_type='Staff' " + condi;
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }


        [HttpGet]
        //public string Update_Addon(string Code, string ID, string Month, string Field, string Data, string Created_by, string Company)
        public string Update_Addon(string Code, string ID, string Month, string Field, string Data, string Created_by, string Company = "")
        {
            if (string.IsNullOrEmpty(Data))
            {
                Data = "0";
            }

            string cleanCode = (Code ?? "").Replace("'", "''");
            string cleanField = (Field ?? "").Replace("'", "").Replace(";", "").Replace("--", "").Trim();
            string cleanData = (Data ?? "0").Replace("'", "''");
            string targetDate = DateTime.Parse(Month).ToString("yyyy-MM-dd");

            // Check if record exists for this employee on the picked date
            string checkQuery = "SELECT TOP 1 ID FROM Monthly_Addon WHERE emp_code = '" + cleanCode + "' AND [Month] >= '" + targetDate + "' AND [Month] < DATEADD(DAY, 1, CAST('" + targetDate + "' AS DATE)) ORDER BY ID DESC";
            DataTable dtCheck = GITAPI.dbFunctions.getTable(checkQuery);
            if (dtCheck != null && dtCheck.Rows.Count > 0)
            {
                string existingId = dtCheck.Rows[0]["ID"].ToString();
                string query = "UPDATE Monthly_Addon SET " + cleanField + " = '" + cleanData + "' WHERE ID = " + existingId;
                GITAPI.dbFunctions.getTable(query);
                return "True";
            }
            else if (!string.IsNullOrEmpty(ID) && ID != "0")
            {
                string query = "UPDATE Monthly_Addon SET " + cleanField + " = '" + cleanData + "' WHERE ID = " + ID;
                GITAPI.dbFunctions.getTable(query);
                return "True";
            }
            else
            {
                JObject ob = new JObject();
                ob["Emp_Code"] = Code;
                ob["ID"] = "0";
                ob[Field] = Data;
                ob["Created_by"] = Created_by;
                ob["Company"] = Company;
                ob["Month"] = DateTime.Parse(Month).ToString("yyyyMMdd");
                ob["Table_Name"] = "Monthly_Addon";
                string Result = Post_Monthly_Addon(ob);
                return Result == "True" ? "Insert" : Result;
            }

        }


        [HttpPost]
        public string Post_Monthly_Addon(JObject jsonData)
        {
            dynamic json = jsonData;
            string Company = isnull(json.Company, "");
            string Table_Name = isnull(json.Table_Name, "");
            string ID = isnull(json.ID, "0");
            string Created_By = isnull(json.Created_by, "0");
            string Query = "";
            Boolean isIDn = false;

            DataTable dt = GITAPI.dbFunctions.getTable("SELECT  * FROM  information_schema.columns where table_name='" + Table_Name + "'");

            DataTable dc = GITAPI.dbFunctions.getTable("SELECT * FROM sys.identity_columns WHERE OBJECT_NAME(object_id) = '" + Table_Name + "'");
            int l = 0;
            if (dc.Rows.Count > 0)
            {
                isIDn = true;
                l = 1;
            }


            SqlConnection con = new SqlConnection(GITAPI.dbFunctions.connectionstring);

            try
            {
                con.Open();
                SqlCommand com = new SqlCommand();
                com.Connection = con;
                com.CommandType = CommandType.Text;
                if (ID == "0")
                {



                    if (isIDn == false)
                    {
                        DataTable dd = GITAPI.dbFunctions.getTable("select isnull(max(" + dt.Rows[0]["Column_Name"].ToString() + "),50)+1 from " + Table_Name);
                        if (dd.Rows.Count > 0)
                        {
                            json[dt.Rows[0]["Column_Name"].ToString()] = dd.Rows[0][0].ToString();
                            ID = dd.Rows[0][0].ToString();
                        }
                    }

                    Query += "insert into " + Table_Name + " (";

                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {

                        Query += dt.Rows[i]["Column_Name"].ToString() + ",";

                    }
                    Query += dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "";

                    Query += ") Values ( ";


                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {

                        Query += "@" + dt.Rows[i]["Column_Name"].ToString() + ",";

                    }
                    Query += "@" + dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "";

                    Query += " )";


                    com.CommandText = Query;




                }
                else
                {
                    Query = "";
                    Query += "update  " + Table_Name + " Set ";

                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {
                        string columnName = dt.Rows[i]["Column_Name"].ToString();
                        string lowerCol = columnName.ToLower();

                        if (lowerCol != "created_date" && lowerCol != "created_by")
                        {
                            Query += dt.Rows[i]["Column_Name"].ToString() + "=@" + dt.Rows[i]["Column_Name"].ToString() + ", ";
                        }

                    }


                    Query += dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "=@" + dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + " ";

                    Query += "where  " + dt.Rows[0]["Column_Name"].ToString() + "=@" + dt.Rows[0]["Column_Name"].ToString() + " ";


                    com.CommandText = Query;
                    if (l == 1)
                    {
                        com.Parameters.Add("@" + dt.Rows[0]["Column_Name"].ToString(), SqlDbType.VarChar).Value = isnull(json[dt.Rows[0]["Column_Name"].ToString()], "0");
                    }
                }


                Query = "";
                for (int i = l; i < dt.Rows.Count; i++)
                {
                    string DF_value = "";
                    string Column_Type = dt.Rows[i]["Data_Type"].ToString().ToUpper();
                    string TB_DF_value = dt.Rows[i]["Column_Default"].ToString().ToUpper();
                    TB_DF_value = TB_DF_value.Replace("'", "").Replace("(", "").Replace(")", "");
                    if (Column_Type.Equals("VARCHAR") || Column_Type.Equals("NVARCHAR") || Column_Type.Equals("CHAR") || Column_Type.Equals("NCHAR"))
                    {
                        DF_value = "";

                    }

                    else if (Column_Type.Equals("DECIMAL") || Column_Type.Equals("FLOAT") || Column_Type.Equals("NUMERIC"))
                    {
                        DF_value = "0";

                    }
                    else
                        DF_value = "";

                    if (TB_DF_value != "")
                        DF_value = TB_DF_value;


                    string Column = dt.Rows[i]["Column_Name"].ToString();

                    if (Column.ToLower().Equals("id"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = ID;
                    }
                    else if (Column.ToLower().Equals("created_date"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = GITAPI.dbFunctions.getdate();
                    }
                    else if (Column.ToLower().Equals("created_by"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = Created_By;
                    }
                    else if (Column.ToLower().Equals("delete_date"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = GITAPI.dbFunctions.getdate();
                    }
                    else if (Column.ToLower().Equals("delete_by"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = Created_By;
                    }
                    else if (Column.ToLower().Equals("status"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = "A";
                    }
                    else
                    {
                        if (Column_Type.Equals("NVARCHAR"))
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.NVarChar).Value = isnull(json[Column], DF_value);
                        }
                        else
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = isnull(json[Column], DF_value);
                        }
                    }


                }



                com.ExecuteNonQuery();
                com.Connection.Close();



                return "True";
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
        }





        [HttpGet]
        public string get_Monthly_Salary_Details(string Month,string branch, string Category, string Company )
        {
            string condi = "";
           // string condi = "";
            //condi += " and  Date1='" + DateTime.Parse(Date).ToString("yyyyMMdd") + "' ";
            if (branch != "0")
            {
                condi += " and e.emp_branch='" + branch + "'";
            }
            if (!string.IsNullOrEmpty(Category) && Category != "0" && Category.ToLower() != "all")
            {
                condi += " and e.emp_category='" + Category.Replace("'", "''") + "'";
            }
            //if (Shift.ToLower() != "all")
            //{
            //    condi += " and  emp_status='" + Status + "'";
            //}
            condi += "and convert(varchar(6),Paying_Month,112)='" + DateTime.Parse(Month).ToString("yyyyMM") + "' ";
            condi += " order by e.emp_code asc";
            string query = " SELECT m.*,e.emp_code as Code,e.emp_name as Name,e.emp_department as Department, " +
                " e.emp_designation as Designation from Monthly_Salary_Details m " +
                " left outer join Employee_Details e on e.emp_code=m.Emp_Code and e.emp_branch=m.Branch_ID and e.emp_id=m.Emp_ID " +
                " where 0=0 " + condi;
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }

        [HttpGet]
        public string delete_Advance_Details(string ID, string UserName, string Status, string Company)
        {
            string q = "UPDATE Advance_Entry SET AD_Status='" + Status + "',Delete_Date='" + GITAPI.dbFunctions.getdate() + "',Delete_by='" + UserName + "'  where ID=" + ID;
            GITAPI.dbFunctions.getTable(q);
            return "True";
        }

        [HttpGet]
        public string get_Advance_Details(string Emp_Code, string Company)
        {
            string condi = "";
            if (Emp_Code.ToLower() != "all")
            {
                condi += " and  a.Emp_Code='" + Emp_Code + "' ";
            }

            condi += " and  a.AD_Status='A' ";
            string query = " SELECT   dbo.Date_(a.Date) AS Date,   a.ID,   a.Emp_Code,   e.emp_name AS Name,   a.Amount,   a.NoOfMonth AS NoOfMonth,  ISNULL(SUM(AE.AE_NoOfMonth), 0) AS PaidMonths,  a.NoOfMonth - ISNULL(SUM(AE.AE_NoOfMonth), 0)       AS RemainingMonths,  a.Category,   a.No_of_InstallmentPayment,   a.Completed_Status FROM Advance_Entry a" +
                " LEFT JOIN employee_details e   ON e.emp_code = a.Emp_Code LEFT JOIN Advance_Entry_Details AE   ON a.ID = AE.AE_Advance_ID   AND ISNULL(AE.AE_AD_Status, '') <> 'D' " +
                " where 0=0 " + condi + " GROUP BY   a.ID,   a.Emp_Code,   e.emp_name,   a.Date,   a.Amount,   a.NoOfMonth,   a.Category,   a.No_of_InstallmentPayment,   a.Completed_Status ORDER BY a.ID DESC";
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }


        [HttpPost]
        public string Post_Advance_Entry(JObject jsonData)
        {
            dynamic json = jsonData;
            string Company = isnull(json.Company, "");
            string Table_Name = isnull(json.Table_Name, "");
            string ID = isnull(json.ID, "0");
            string Created_By = isnull(json.Created_by, "0");
            string Query = "";
            Boolean isIDn = false;

            DataTable dt = GITAPI.dbFunctions.getTable("SELECT  * FROM  information_schema.columns where table_name='" + Table_Name + "'");

            DataTable dc = GITAPI.dbFunctions.getTable("SELECT * FROM sys.identity_columns WHERE OBJECT_NAME(object_id) = '" + Table_Name + "'");
            int l = 0;
            if (dc.Rows.Count > 0)
            {
                isIDn = true;
                l = 1;
            }


            SqlConnection con = new SqlConnection(GITAPI.dbFunctions.connectionstring);

            try
            {
                con.Open();
                SqlCommand com = new SqlCommand();
                com.Connection = con;
                com.CommandType = CommandType.Text;
                if (ID == "0")
                {



                    if (isIDn == false)
                    {
                        DataTable dd = GITAPI.dbFunctions.getTable("select isnull(max(" + dt.Rows[0]["Column_Name"].ToString() + "),50)+1 from " + Table_Name );
                        if (dd.Rows.Count > 0)
                        {
                            json[dt.Rows[0]["Column_Name"].ToString()] = dd.Rows[0][0].ToString();
                            ID = dd.Rows[0][0].ToString();
                        }
                    }

                    Query += "insert into " + Table_Name + " (";

                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {

                        Query += dt.Rows[i]["Column_Name"].ToString() + ",";

                    }
                    Query += dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "";

                    Query += ") Values ( ";


                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {

                        Query += "@" + dt.Rows[i]["Column_Name"].ToString() + ",";

                    }
                    Query += "@" + dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "";

                    Query += " )";


                    com.CommandText = Query;




                }
                else
                {
                    Query = "";
                    Query += "update  " + Table_Name + " Set ";

                    for (int i = l; i < dt.Rows.Count - 1; i++)
                    {
                        string columnName = dt.Rows[i]["Column_Name"].ToString();
                        string lowerCol = columnName.ToLower();

                        if (lowerCol != "created_date" && lowerCol != "created_by")
                        {
                            Query += dt.Rows[i]["Column_Name"].ToString() + "=@" + dt.Rows[i]["Column_Name"].ToString() + ", ";
                        }

                    }


                    Query += dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + "=@" + dt.Rows[dt.Rows.Count - 1]["Column_Name"].ToString() + " ";

                    Query += "where  " + dt.Rows[0]["Column_Name"].ToString() + "=@" + dt.Rows[0]["Column_Name"].ToString() + " ";


                    com.CommandText = Query;
                    if (l == 1)
                    {
                        com.Parameters.Add("@" + dt.Rows[0]["Column_Name"].ToString(), SqlDbType.VarChar).Value = isnull(json[dt.Rows[0]["Column_Name"].ToString()], "0");
                    }
                }


                Query = "";
                for (int i = l; i < dt.Rows.Count; i++)
                {
                    string DF_value = "";
                    string Column_Type = dt.Rows[i]["Data_Type"].ToString().ToUpper();
                    string TB_DF_value = dt.Rows[i]["Column_Default"].ToString().ToUpper();
                    TB_DF_value = TB_DF_value.Replace("'", "").Replace("(", "").Replace(")", "");
                    if (Column_Type.Equals("VARCHAR") || Column_Type.Equals("NVARCHAR") || Column_Type.Equals("CHAR") || Column_Type.Equals("NCHAR"))
                    {
                        DF_value = "";

                    }

                    else if (Column_Type.Equals("DECIMAL") || Column_Type.Equals("FLOAT") || Column_Type.Equals("NUMERIC"))
                    {
                        DF_value = "0";

                    }
                    else
                        DF_value = "";

                    if (TB_DF_value != "")
                        DF_value = TB_DF_value;


                    string Column = dt.Rows[i]["Column_Name"].ToString();

                    if (Column.ToLower().Equals("id"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = ID;
                    }
                    else if (Column.ToLower().Equals("created_date"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = GITAPI.dbFunctions.getdate();
                    }
                    else if (Column.ToLower().Equals("created_by"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = Created_By;
                    }
                    else if (Column.ToLower().Equals("delete_date"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = GITAPI.dbFunctions.getdate();
                    }
                    else if (Column.ToLower().Equals("delete_by"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = Created_By;
                    }
                    else if (Column.ToLower().Equals("ad_status"))
                    {
                        com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = "A";
                    }
                    else
                    {
                        if (Column_Type.Equals("NVARCHAR"))
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.NVarChar).Value = isnull(json[Column], DF_value);
                        }
                        else
                        {
                            com.Parameters.Add("@" + Column, SqlDbType.VarChar).Value = isnull(json[Column], DF_value);
                        }
                    }


                }



                com.ExecuteNonQuery();
                com.Connection.Close();



                return "True";
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
        }




        [HttpGet]
        public string delete_Holiday(string ID, string UserName, string Status, string Company)
        {
            string q = "UPDATE Holiday_Details SET Status='" + Status + "',Delete_Date='" + GITAPI.dbFunctions.getdate() + "',Delete_by='" + UserName + "'  where ID=" + ID;
            GITAPI.dbFunctions.getTable(q);
            return "True";
        }

        [HttpGet]
        public string get_Holiday_Details(string Date, string Company)
        {
            string condi = "";
            //if (Emp_Code.ToLower() != "all")
            //{
            //    condi += " and  a.Emp_Code='" + Emp_Code + "' ";
            //}

            condi += " and  Status='A' ";
            string query = " SELECT dbo.Date_(Date) as Date,* FROM Holiday_Details " +
                " where 0=0 " + condi;
            DataTable dt = GITAPI.dbFunctions.getTable(query);
            string data = GITAPI.dbFunctions.GetJSONString(dt);
            return data;

        }



        [HttpGet]
        public string Generate_Pay_Slip(string Month,string ToDate, string Company)
        {

            DateTime firstday = DateTime.Parse(Month); // Example date
           // firstday = new DateTime(firstday.Year, firstday.Month, 1);
            DateTime Todate = DateTime.Parse(ToDate);
            DataTable dt1 = GITAPI.dbFunctions.getTable("Select emp_id from Employee_Details where (UPPER(emp_type)<>'CONTRACT LABOUR') and emp_status = 'Active'");
            foreach (DataRow dr in dt1.Rows)
            {
                string emp_code = dr["emp_id"].ToString();
                GITAPI.dbFunctions.getTable("Pr_Get '" + emp_code + "' ");
            }


            string From = firstday.ToString("yyyy-MM-dd");
            string todateof = Todate.ToString("yyyy-MM-dd");
            string Policies = "default";

            DataTable dt = GITAPI.dbFunctions.getTable("select * from Company_Master where CM_ID='"+Company.Replace("_","")+"'");

            if(dt.Rows.Count>0)
            {
                Policies = dt.Rows[0]["CM_Type"].ToString(); 
            }
            string isweekend = "Yes";
            try
            {
                DataTable dsetting = GITAPI.dbFunctions.getTable("select * from Setting_Master where S_Variable='Isweekend'");
                isweekend = dsetting.Rows[0]["S_Default"].ToString();
            }
            catch { }
            //DateTime lastDay = DateTime.Parse(To); // Example date
            DateTime lastDay = firstday.AddMonths(1).AddDays(-1);

            string To = lastDay.ToString("yyyy-MM-dd");


            string Update_Query = "";

            string Present_Day = " CAST(SUM(CASE WHEN ISNULL(am.HasP, 0) = 1 AND ISNULL(am.HasHalfPaidLeave, 0) = 1 AND DATENAME(WEEKDAY,d.Date1) <> isnull(e.emp_weekoff,'Sunday') THEN 1.00 WHEN ISNULL(am.HasP, 0) = 0 AND ISNULL(am.HasHalfPaidLeave, 0) = 1 AND DATENAME(WEEKDAY,d.Date1) <> isnull(e.emp_weekoff,'Sunday') THEN 0.50 WHEN DATENAME(WEEKDAY,d.Date1) <> isnull(e.emp_weekoff,'Sunday') AND (ISNULL(am.HasP, 0) = 1 OR ISNULL(AM_Status,'A') IN ('P','H','OD','CL','EL')) THEN 1.00 ELSE 0.00 END) AS DECIMAL(18,2))";
           
            string Weekoff_Day = "  COUNT( CASE       WHEN am_Weekoff = 'WeekOff' OR am_status='WOFF' OR (e.Emp_WeekOff IS NOT NULL AND DATENAME(WEEKDAY, d.Date1) = e.Emp_WeekOff) THEN 1 END)  ";
            string Absent_Day = " CAST(SUM(CASE WHEN ISNULL(am.HasP, 0) = 0 AND ISNULL(am.HasHalfPaidLeave, 0) = 1 AND DATENAME(WEEKDAY, d.Date1) <> 'Sunday' THEN 0.50 WHEN ISNULL(AM_Status, 'A') IN ('A', '-', 'L') AND DATENAME(WEEKDAY, d.Date1) <> 'Sunday' THEN 1.00 ELSE 0.00 END) AS DECIMAL(18,2)) ";
            if (isweekend=="No")
            {
                //Present_Day = " COUNT(CASE WHEN ISNULL(AM_Status, 'A') NOT IN ('A', '-', 'L') THEN 1 END) ";
                Present_Day = "  CAST(SUM(CASE WHEN ISNULL(am.HasP, 0) = 1 AND ISNULL(am.HasHalfLeave, 0) = 1 AND DATENAME(WEEKDAY,d.Date1) <> isnull(e.emp_weekoff,'Sunday') THEN 0.50 WHEN DATENAME(WEEKDAY,d.Date1) <> isnull(e.emp_weekoff,'Sunday') AND (ISNULL(am.HasP, 0) = 1 OR ISNULL(AM_Status,'A') IN ('P','H','OD')) THEN 1.00 ELSE 0.00 END) AS DECIMAL(18,2))";
                //Weekoff_Day = " COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'W' THEN 1 END) ";
                Weekoff_Day = " COUNT( CASE  WHEN DATENAME(WEEKDAY,d.Date1)=ISNULL(e.emp_weekoff,'SUNDAY')   AND (ISNULL(AM_Status,'A')='P' or ISNULL(AM_Status,'A')='WO' or ISNULL(AM_Status,'A')='A') THEN 1 END)  ";
                Absent_Day = " CAST(SUM(CASE WHEN ISNULL(am.HasP, 0) = 1 AND ISNULL(am.HasHalfLeave, 0) = 1 AND DATENAME(WEEKDAY, d.Date1) <> 'Sunday' THEN 0.50 WHEN ISNULL(AM_Status, 'A') IN ('A', '-', 'L') AND DATENAME(WEEKDAY, d.Date1) <> 'Sunday' THEN 1.00 ELSE 0.00 END) AS DECIMAL(18,2)) ";
            }
            string Total_Day = "(DATEDIFF(DAY, '" + DateTime.Parse(From).ToString("yyyy-MM-dd") + "', '" + DateTime.Parse(todateof).ToString("yyyy-MM-dd") + "')+1)";// DAY(EOMONTH('"+DateTime.Parse(Month).ToString("yyyyMMdd")+"')) ";
            int WEEKEND_COUNT = 0;
             DataTable dkd   = GITAPI.dbFunctions.getTable("Pr_Get_Weekend_count '" + DateTime.Parse(Month).ToString("yyyy-MM-dd") + "' ");
            WEEKEND_COUNT = int.Parse(dkd.Rows[0]["DayCount"].ToString());
            //string PF = " CASE WHEN ROUND( (((ISNULL(am.Present_Days, 0) * ed.emp_basic) / " + Total_Day + ") +" +
            //            " ((ISNULL(am.Present_Days, 0) * ed.emp_da) / " + Total_Day + ")) * (isnull(SP_PF,0)/100), 2 ) > 1800 THEN 1800.00 ELSE ROUND( " +
            //            " (((ISNULL(am.Present_Days, 0) *ed.emp_basic) / " + Total_Day + ") + ((ISNULL(am.Present_Days, 0) * ed.emp_da) / " +
            //            Total_Day + ")) *(isnull(SP_PF,0)/100), 2 )  END ";
            DataTable Totaldayh = GITAPI.dbFunctions.getTable(" select DAY(EOMONTH('" + DateTime.Parse(Month).ToString("yyyyMMdd") + "')) as A");
            int a = int.Parse(Totaldayh.Rows[0]["A"].ToString());
            // int subtracted = int.Parse(Present_Day) + int.Parse(Weekoff_Day);// a-WEEKEND_COUNT;
            string subtracted = "(DATEDIFF(DAY,'"+ firstday+"','"+Todate+"')+1)";//"(COUNT(CASE   WHEN DATENAME(WEEKDAY,d.Date1) <> isnull(e.emp_weekoff,'Sunday') AND ISNULL(AM_Status,'A') in ('P','CL','EL','OD')  THEN 1 END)" + "+" + " COUNT( CASE  WHEN DATENAME(WEEKDAY,d.Date1)=ISNULL(e.emp_weekoff,'SUNDAY')   AND (ISNULL(AM_Status,'A')='P' or ISNULL(AM_Status,'A')='WO')  THEN 1 END)) ";


            //string PF = " CASE WHEN ROUND( ((((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_basic) / " + subtracted + ") +" +
            //            " (((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_da) / " + subtracted + ")) * (isnull(emp_pf,0)/100), 2 ) > 1800 THEN 1800.00 ELSE ROUND( " +
            //            " ((((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) *ed.emp_basic) / " + subtracted + ") + (((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_da) / " +
            //            subtracted + ")) *(isnull(emp_pf,0)/100), 2 )  END ";

            string PF = @"
    ROUND(CASE
        WHEN ISNULL(ma.D_PF, 0) <> 0
            THEN ma.D_PF
        ELSE
            CASE
                WHEN ROUND(
                    (
                        (ISNULL(am.Present_Days, 0) + ISNULL(am.WO, 0))
                        * ed.emp_basic
                    ) / " + subtracted + @"
                    * (ISNULL(12.0, 0) / 100.0),
                    2
                ) > 3000
                THEN 3000.00
                ELSE ROUND(
                    (
                        (ISNULL(am.Present_Days, 0) + ISNULL(am.WO, 0))
                        * ed.emp_basic
                    ) / " + subtracted + @"
                    * (ISNULL(12.0, 0) / 100.0),
                    2
                )
            END
    END,0)";

            
            
            // string PF = "ROUND((ISNULL(emp_pf,0)/emp_fixed_salary * ),2)";
            //string Esi = " CASE WHEN ISNULL(ed.emp_fixed_salary, 0) + ISNULL(ma.A_OT_Amount, 0) <= 21000 " +
            //    " THEN ROUND((((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) *ed.emp_gross_salary) / " +
            //    " " + subtracted + ") *(isnull(emp_esi, 0) / 100), 2) ELSE isnull(emp_esi,0.00) END ";
            
            
            
            // int calculated_Day = int.Parse(WEEKEND_COUNT) - Total_Day;

            string Esi = @"
    ROUND(CASE
        WHEN ISNULL(ma.D_ESI, 0) <> 0
            THEN ma.D_ESI

        WHEN ISNULL(ed.emp_fixed_salary, 0)
             + ISNULL(ma.A_OT_Amount, 0) <= 21000
        THEN
            ROUND(
                (
                    (
                        (ISNULL(am.Present_Days, 0) + ISNULL(am.WO, 0))
                        * ed.emp_gross_salary
                    ) / " + subtracted + @"
                ) * (ISNULL(ed.emp_esi, 0) / 100.0),
                2
            )

        ELSE 0.00
    END,0)";


            string E_Basic = " (((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_basic) / " + subtracted + ") ";
            //string E_Hra = " (((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_hra) / "+ subtracted + ") ";

            //string E_DA = " (((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_da) / "+ subtracted + ") ";
            //string E_Conveyance = " (((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_conveyance) / "+ subtracted + ") ";
            //string E_Washing = " (((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_month_allow) / "+ subtracted + ") ";
            //string E_Medical = " (((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_medical) / "+ subtracted + ") ";
            //string Special_Allovance = " (((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_Special_Allovence) / " + subtracted + ") ";
            //string LTA = " (((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_LTA) / " + subtracted + ") ";
            //string OTI = "(((ISNULL(am.Present_Days, 0)+ISNULL(am.WO,0)) * ed.emp_OTI) / " + subtracted + ") ";

            string E_Hra = "ed.emp_hra";

            string E_DA = "ed.emp_da";
            string E_Conveyance = "ed.emp_conveyance";
            string E_Washing = "ed.emp_month_allow";
            string E_Medical = "ed.emp_medical";
            string Special_Allovance = "ed.emp_Special_Allovence";
            string LTA = "ed.emp_LTA";
            string OTI = "ed.emp_OTI";
           
            if (Policies.ToLower().Equals("daily wages"))
            {
                Present_Day = " COUNT(CASE WHEN ISNULL(AM_Status, 'A') IN ('P',  'O')  THEN 1 END) ";
                Total_Day = " 26 ";
                PF = "0";
                Esi = "0"; 
                E_Basic = " ((ISNULL(am.Present_Days, 0) * ed.emp_basic) / " + Total_Day + ") ";
                E_Hra = " ((ISNULL(am.Present_Days, 0) * ed.emp_hra) / " + Total_Day + ") ";

                E_DA = " ((ISNULL(am.Present_Days, 0) * ed.emp_da) / " + Total_Day + ") ";
                E_Conveyance = " ((ISNULL(am.Present_Days, 0) * ed.emp_conveyance) / " + Total_Day + ") ";
                E_Washing = " ((ISNULL(am.Present_Days, 0) * ed.emp_month_allow) / " + Total_Day + ") ";
                E_Medical = " ((ISNULL(am.Present_Days, 0) * ed.emp_medical) / " + Total_Day + ") ";

                Update_Query = " update Monthly_Salary_Details set " +
                    " D_ESI = round(((Total_Salar_Earned - E_Washing - E_OT_Amount - E_Others) * 4) / 100, 0), " +
                    " D_PF = round(((E_Basic + E_DA) * 25) / 100, 0), " +
                    " Total_Deduct = Total_Deduct + round(((Total_Salar_Earned - E_Washing - E_OT_Amount - E_Others) * 4) / 100, 0) + round(((E_Basic + E_DA) * 25) / 100, 0), " +
                    " Take_Home = Take_Home - round(((Total_Salar_Earned - E_Washing - E_OT_Amount - E_Others) * 4) / 100, 0) - round(((E_Basic + E_DA) * 25) / 100, 0) " +
                    " where convert(varchar(6),Paying_Month,112)='" + DateTime.Parse(Month).ToString("yyyyMM") + "' ";
            }

            string fromBound = DateTime.Parse(From).ToString("yyyyMMdd");
            string toNextBound = DateTime.Parse(todateof).AddDays(1).ToString("yyyyMMdd");
            string payMonthYm = DateTime.Parse(ToDate).ToString("yyyyMM");
            string monthStart = new DateTime(DateTime.Parse(todateof).Year, DateTime.Parse(todateof).Month, 1).ToString("yyyyMMdd");
            string nextMonthStart = new DateTime(DateTime.Parse(todateof).Year, DateTime.Parse(todateof).Month, 1).AddMonths(1).ToString("yyyyMMdd");

            string query = $@" SET XACT_ABORT ON;
                            BEGIN TRANSACTION;
                            DELETE FROM Monthly_Salary_Details WHERE convert(varchar(6),Paying_Month,112)='{payMonthYm}';
                            Declare @ID int
                                set @ID=isnull((select max(ID) from Monthly_Salary_Details),0)
                            INSERT INTO Monthly_Salary_Details (ID, Emp_Code, Total_Gross, Total_Salary, F_Basic, 
                            F_HRA, F_Medical, F_Special, F_Washing,F_Medical_Allowance,F_Travelling_Allowance, F_Incentive,
                            F_Monthly_Allow, F_Conveyance,F_Others,F_Education, F_Petrol, F_Mobile, F_Suspence, F_PF, F_ESCI, 
                            E_Basic, E_HRA, E_Special,E_Washing, E_Incentive, E_Petrol, E_Mobile, E_Suspence, E_Dressing, E_Conveyance,
                            E_Education, E_OT_Amount, E_TA, E_Att_Bonus, E_NightShift, E_Others,E_Medical, D_PF, D_ESI,
                            D_Pro_Tax, D_Income_Tax, D_Cateen, D_TDS, D_LOP_Amount, D_Advance, D_LateMin, D_Other1,
                            D_Other2, D_Other3, Paid_Date, Account_No, Paying_Mode, Paying_Month, Total_Day, Present_Days,
                            Paying_Days, LOP_Days, OT_Hours, Total_Salar_Earned, Total_Deduct, Take_Home, Created_by,
                            Created_Date, Status, Emp_Name, Emp_Department, F_DA, E_DA,Advance, F_Deduct, Emp_Designation, 
                            Fixed_Salary, Pay_Mode, Account_Number, Bank_Name, Bank_Branch, IFCS_Code,Branch_ID,Emp_ID,LOP_min )

                            SELECT Row_Number() over (order by ed.emp_code)+@ID,ed.emp_code,
                                   ed.emp_gross_salary AS Total_Gross,
                                   ed.emp_fixed_salary AS Total_Salary,
                                   ed.emp_basic AS F_Basic,
                                   ed.emp_hra AS F_HRA,
                                   ISNULL(ma.A_Medical_Allow, 0)+ed.emp_medical AS F_Medical,
                                   ed.emp_Special_Allovence AS F_Special,
                                   ed.emp_LTA AS F_Washing,
                                   ISNULL(ma.A_Medical_Allow, 0) AS F_Medical_Allowance,
                                   ISNULL(ma.A_Travel_Allow, 0) AS F_Travelling_Allowance,
                                   ISNULL(ma.A_Incentive, 0) AS F_Incentive,
                                   0.00 AS F_Monthly_Allow,
                                   ISNULL(ma.A_Conveyance, 0)+ed.emp_conveyance AS F_Conveyance,
                                   ISNULL(ma.A_Others, 0)+ed.emp_month_allow AS F_Others,
                                   ISNULL(ma.A_Arrears, 0) as F_Education,
                                   0.00 AS F_Petrol,
                                   ISNULL(ma.A_Mobile_Allow, 0) AS F_Mobile,
                                   0.00 AS F_Suspence,
                                   {PF} AS F_PF,
                                   {Esi} AS F_ESCI,
                                   {E_Basic} AS E_Basic,
                                   {E_Hra} AS E_HRA,
                                   {Special_Allovance} AS E_Special,
                                   {E_Washing} AS E_Washing,
                                   ISNULL(ma.A_Incentive, 0) AS E_Incentive,
                                   0.00 AS E_Petrol,
                                   0.00 AS E_Mobile,
                                   0.00 AS E_Suspence,
                                   0.00 AS E_Dressing,
                                   ISNULL(ma.A_Conveyance, 0) +
                                   {E_Conveyance} AS E_Conveyance,
                                   ISNULL(ma.A_Arrears, 0) AS E_Education,
                                     CASE WHEN ed.emp_OT_Calculate IS NULL or ed.emp_OT_Calculate='Yes' then (  ROUND(  
  CONVERT(decimal(18,2),
    (ISNULL(am.OT_Minutes, 0)/60.0) *
    (
        (ed.emp_gross_salary * 12.0) /
        (365.0 * 8.0)
    )
),0)+(ISNULL(ma.A_OP_Amount, 0))  ) else 0 end AS E_OT_Amount,
                                   0.00 AS E_TA,
                                   ISNULL(ma.A_Att_Bonus, 0) AS E_Att_Bonus,
                                   0.00 AS E_NightShift,
                                   ISNULL(ma.A_Others, 0)  AS E_Others,
                                   ISNULL(ma.A_Medical_Allow, 0) +
                                   {E_Medical} as E_Medical,
                                    {PF} AS D_PF,
                                    {Esi} AS D_ESI,
                                   ISNULL(ma.D_Pro_Tax, 0) AS D_Pro_Tax,
                                   ISNULL(ma.D_Income_Tax, 0) AS D_Income_Tax,
                                   ISNULL(ma.F_Deduct, 0) AS D_Canteen,
                                   ISNULL(ma.D_TDS, 0) AS D_TDS,
                                   ROUND((({Total_Day} - ISNULL(am.Present_Days, 0)) * ed.emp_fixed_salary) / 
                                    {Total_Day}, 2) AS D_LOP_Amount,
                                   isnull(ma.D_Advance,0) AS D_Advance,
                                   convert(decimal(18,2),round(lop_min,2)*(ed.emp_fixed_salary/30)/isnull(((DATEDIFF(MINUTE, CAST(sh_intime AS TIME), CAST(sh_outtime AS TIME)))),1)) AS D_LateMin,
                                   ISNULL(ma.D_Others, 0) AS D_Other1,
                                   isnull(ma.D_Welfare,0) AS D_Other2,
                                   0.00 AS D_Other3,
                                   '{GITAPI.dbFunctions.getdate()}' AS Paid_Date,
                                   ed.emp_accout_number AS Account_No,
                                   ed.emp_pay_mode AS Paying_Mode,
                                   '{DateTime.Parse(ToDate).ToString("yyyyMMdd")}' AS Paying_Month,
                                   {Total_Day} AS Total_Day,
                                   ISNULL(am.Present_Days, 0) AS Present_Days,
                                   (ISNULL(am.Present_Days, 0) + ISNULL(am.WO, 0)) AS Paying_Days,
                                    ISNULL(am.Absent_Days, 0) AS LOP_Days,
                                  
RIGHT('0' + CAST(CAST(ISNULL(am.OT_Minutes,0) AS INT) / 60 AS VARCHAR(2)),2)
+ ':' +
RIGHT('0' + CAST(CAST(ISNULL(am.OT_Minutes,0) AS INT) % 60 AS VARCHAR(2)),2) AS OT_Hours,
                                   ROUND(( {E_Basic} + {E_Hra} + {E_DA} +{Special_Allovance}+{LTA}+{OTI}
                                  + ISNULL(ma.A_Incentive, 0) 
                                  + ISNULL(ma.A_Petrol_Allow, 0) 
                                  + CASE WHEN ed.emp_OT_Calculate IS NULL or ed.emp_OT_Calculate='Yes' then ROUND(  
                                    CONVERT(decimal(18,2),
    (ISNULL(am.OT_Minutes, 0)/60.0 )*
    (
        (ed.emp_gross_salary * 12.0) /
        (365.0 * 8.0)
    )
) ,0)+(ISNULL(ma.A_OP_Amount, 0))   else 0 end
                                  + ISNULL(ma.A_Mobile_Allow, 0) 
                                  + ISNULL(ma.A_Att_Bonus, 0) 
                                  + (ISNULL(ma.A_Conveyance, 0) + {E_Conveyance} )
                                  + (ISNULL(ma.A_Medical_Allow, 0) + {E_Medical} )
                                  + ISNULL(ma.A_Arrears, 0) 
                                  + ISNULL(ma.A_OT_Amount, 0) 
                                  + (ISNULL(ma.A_Others, 0) + {E_Washing} )
                                    ), 2) AS Total_Salar_Earned,
                                   ROUND({PF} + {Esi} + 
                                    ISNULL(ma.D_Pro_Tax, 0) + 
                                    ISNULL(ma.D_Income_Tax, 0) + 
                                    ISNULL(ma.D_TDS, 0) + 
                                    ISNULL(ma.D_Welfare, 0) + 
                                    ISNULL(AED.AE_Amount,0)+
                                    ISNULL(ma.F_Deduct,0)+
                                    ISNULL(ma.D_Advance, 0) + 
                                    ISNULL(ma.D_Loan, 0) + 
                                    ISNULL(ma.D_Others, 0) ,0) AS Total_Deduct,
                                   ROUND(({E_Basic} + {E_Hra} + {E_DA} + {Special_Allovance}+{LTA}+{OTI}+
                                    ISNULL(ma.A_Incentive, 0) + 
                                    ISNULL(ma.A_Petrol_Allow, 0) + 
                                    ISNULL(ma.A_Mobile_Allow, 0) +   
                                    ISNULL(ma.A_Att_Bonus, 0) + 
                                    (ISNULL(ma.A_Conveyance, 0) +{E_Conveyance} ) +
                                    (ISNULL(ma.A_Medical_Allow, 0) + {E_Medical} ) + 
                                    ISNULL(ma.A_Arrears, 0) +
                                    ISNULL(ma.A_OT_Amount, 0) + 
                                  CASE WHEN ed.emp_OT_Calculate IS NULL or ed.emp_OT_Calculate='Yes' then  ROUND(  
                                     CONVERT(decimal(18,2),
   ( ISNULL(am.OT_Minutes, 0) / 60.0 )*
    (
        (ed.emp_gross_salary * 12.0) /
        (365.0 * 8.0)
    )
),0)+(ISNULL(ma.A_OP_Amount, 0)) else 0 end  +
                                    (ISNULL(ma.A_Others, 0) + {E_Washing} ))
                                    - ROUND( {PF}  + {Esi} + 
                                    ISNULL(ma.D_Pro_Tax, 0) + 
                                    ISNULL(AED.AE_Amount,0)+
                                    ISNULL(ma.D_Income_Tax, 0) +
                                    ISNULL(ma.F_Deduct,0)+
                                    ISNULL(ma.D_TDS, 0) + 
                                    ISNULL(ma.D_Welfare, 0) + 
                                    ISNULL(ma.D_Advance, 0) + 
                                    ISNULL(ma.D_Loan, 0) + 
                                    ISNULL(ma.D_Others, 0)
                                  , 0), 2) AS Take_Home,
                                   'System' AS Created_by,
                                   '{GITAPI.dbFunctions.getdate()}' AS Created_Date,
                                   'Active' AS Status,
                                   ed.emp_name AS Emp_Name,
                                   ed.emp_department AS Emp_Department,
                                   ed.emp_da AS F_DA,
                                   {E_DA} AS E_DA,
                                    ISNULL(AED.AE_Amount,0) AS Advance,
                                   ISNULL(ma.F_Deduct,0) AS F_Deduct,
                                   ed.emp_designation AS Emp_Designation,
                                   ed.emp_fixed_salary AS Fixed_Salary,
                                   ed.emp_pay_mode AS Pay_Mode,
                                   ed.emp_accout_number AS Account_Number,
                                   ed.emp_bank_name AS Bank_Name,
                                   ed.emp_bank_branch AS Bank_Branch,
                                   ed.emp_ifcs_code AS IFCS_Code,ed.emp_branch,ed.Emp_ID,lop_min
                            FROM Employee_Details ed
                            left outer join Shift_Master on emp_shift=sh_id
                            LEFT OUTER JOIN (
                                SELECT  
                                    e.emp_code AS Emp_Code,e.emp_branch as Branch_ID,e.emp_id as Emp_ID,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'CL' THEN 1 END) AS CL,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') IN ('EL', 'SL') THEN 1 END) AS EL,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'PL' THEN 1 END) AS PL,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'CL/2' THEN 1 END) AS CL_2,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') IN ('EL/2', 'SL/2') THEN 1 END) AS EL_2,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'PL/2' THEN 1 END) AS PL_2,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'CL/LOP' THEN 1 END) AS CL_LOP,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') IN ('EL/LOP', 'SL/LOP') THEN 1 END) AS EL_LOP,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'PL/LOP' THEN 1 END) AS PL_LOP,
                                    {Weekoff_Day} AS WO,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'H' THEN 1 END) AS PH,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'HF' THEN 1 END) AS HF,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'OT' THEN 1 END) AS OT,
                                    COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'OT/2' THEN 1 END) AS OT_2,
                                    SUM(ISNULL(am.am_ot_min,0)) AS OT_Minutes,
                                    {Present_Day} AS Present_Days,
                                    {Absent_Day} AS Absent_Days,
                                    (isnull(sum(case when isnull(am_intime,'0')!='0' then (am_latemincome+am_earliargo) else 0 end),0)) as lop_min
                                FROM DateSequence_('{DateTime.Parse(From).ToString("yyyyMMdd")}', '{DateTime.Parse(todateof).ToString("yyyyMMdd")}') d
                                CROSS JOIN Employee_Details e
                                LEFT JOIN (
                                    SELECT am_empid,
                                           CAST(am_date AS DATE) AS am_date,
                                           MAX(CASE WHEN am_status = 'P' THEN 1 ELSE 0 END) AS HasP,
                                           MAX(CASE WHEN am_leave_type = 0.5 THEN 1 ELSE 0 END) AS HasHalfLeave,
                                           MAX(CASE WHEN am_status IN ('CL','EL','SL') AND am_leave_type = 0.5 THEN 1 ELSE 0 END) AS HasHalfPaidLeave,
                                           COALESCE(
                                               MAX(CASE WHEN am_status IN ('CL','EL','SL','PL','LOP','OD','H','WOFF') THEN am_status END),
                                               MAX(am_status)
                                           ) AS am_status,
                                           MAX(am_Weekoff) AS am_Weekoff,
                                           COALESCE(MAX(CASE WHEN am_status = 'P' THEN am_intime END), MAX(am_intime)) AS am_intime,
                                           SUM(CASE WHEN ISNULL(am_intime, '0') <> '0' THEN ISNULL(am_latemincome, 0) ELSE 0 END) AS am_latemincome,
                                           SUM(CASE WHEN ISNULL(am_intime, '0') <> '0' THEN ISNULL(am_earliargo, 0) ELSE 0 END) AS am_earliargo,
                                           SUM(ISNULL(am_ot_min, 0)) AS am_ot_min
                                    FROM Attendance_Master WITH (NOLOCK)
                                    WHERE am_date >= '{fromBound}' AND am_date < '{toNextBound}' AND am_active_status = 'A'
                                    GROUP BY am_empid, CAST(am_date AS DATE)
                                ) am ON am.am_date = CAST(d.Date1 AS DATE) AND am.am_empid = e.emp_id
                                GROUP BY e.emp_code,e.emp_branch,e.emp_id
                            ) AS am ON ed.emp_code = am.Emp_Code
                            and ed.emp_id=am.Emp_ID and am.Branch_ID=ed.emp_branch
                            LEFT OUTER JOIN (
                                SELECT
                                    Emp_Code,
                                    SUM(ISNULL(A_Medical_Allow, 0)) AS A_Medical_Allow,
                                    SUM(ISNULL(A_Travel_Allow, 0)) AS A_Travel_Allow,
                                    SUM(ISNULL(A_Incentive, 0)) AS A_Incentive,
                                    SUM(ISNULL(A_Conveyance, 0)) AS A_Conveyance,
                                    SUM(ISNULL(A_Others, 0)) AS A_Others,
                                    SUM(ISNULL(A_Arrears, 0)) AS A_Arrears,
                                    SUM(ISNULL(A_Mobile_Allow, 0)) AS A_Mobile_Allow,
                                    SUM(ISNULL(A_OP_Amount, 0)) AS A_OP_Amount,
                                    SUM(ISNULL(A_Att_Bonus, 0)) AS A_Att_Bonus,
                                    SUM(ISNULL(A_Petrol_Allow, 0)) AS A_Petrol_Allow,
                                    SUM(ISNULL(A_OT_Amount, 0)) AS A_OT_Amount,
                                    SUM(ISNULL(D_PF, 0)) AS D_PF,
                                    SUM(ISNULL(D_ESI, 0)) AS D_ESI,
                                    SUM(ISNULL(D_Pro_Tax, 0)) AS D_Pro_Tax,
                                    SUM(ISNULL(D_Income_Tax, 0)) AS D_Income_Tax,
                                    SUM(ISNULL(D_TDS, 0)) AS D_TDS,
                                    SUM(ISNULL(D_Advance, 0)) AS D_Advance,
                                    SUM(ISNULL(D_Others, 0)) AS D_Others,
                                    SUM(ISNULL(D_Welfare, 0)) AS D_Welfare,
                                    SUM(ISNULL(F_Deduct, 0)) AS F_Deduct,
                                    SUM(ISNULL(D_Loan, 0)) AS D_Loan
                                FROM Monthly_Addon
                                WHERE [Month] >= '{fromBound}' AND [Month] < '{toNextBound}'
                                GROUP BY Emp_Code
                            ) ma ON ed.emp_code = ma.Emp_Code
                            LEFT OUTER JOIN (
                                SELECT AE_Emp_Code, SUM(ISNULL(AE_Amount, 0)) AS AE_Amount
                                FROM Advance_Entry_Details
                                WHERE AE_Date >= '{monthStart}' AND AE_Date < '{nextMonthStart}'
                                GROUP BY AE_Emp_Code
                            ) AED ON AED.AE_Emp_Code = ed.emp_id
                            WHERE ed.emp_status = 'Active' and (UPPER(ed.emp_type)<>'CONTRACT LABOUR');
                            {Update_Query}
                            COMMIT TRANSACTION; ";
          
            GITAPI.dbFunctions.getTable(query);

            return "True";

        }
        //        [HttpGet]
        //public string Generate_Pay_Slip(string Month, string Company)
        //{

        //    DateTime firstday = DateTime.Parse(Month); // Example date
        //    firstday = new DateTime(firstday.Year, firstday.Month, 1);


        //    string From = firstday.ToString("yyyy-MM-dd");

        //    string Policies = "default";

        //    DataTable dt = GITAPI.dbFunctions.getTable("select * from Company_Master where CM_ID='" + Company.Replace("_", "") + "'");

        //    if (dt.Rows.Count > 0)
        //    {
        //        Policies = dt.Rows[0]["CM_Type"].ToString();
        //    }
        //    string isweekend = "Yes";
        //    try
        //    {
        //        DataTable dsetting = GITAPI.dbFunctions.getTable("select * from Setting_Master where S_Variable='Isweekend'");
        //        isweekend = dsetting.Rows[0]["S_Default"].ToString();
        //    }
        //    catch { }
        //    //DateTime lastDay = DateTime.Parse(To); // Example date
        //    DateTime lastDay = firstday.AddMonths(1).AddDays(-1);

        //    string To = lastDay.ToString("yyyy-MM-dd");


        //    string Update_Query = "";

        //    string Present_Day = " COUNT(CASE WHEN ISNULL(AM_Status, 'A') NOT IN ('A', '-', 'L') OR DATENAME(WEEKDAY, d.Date1) = 'Sunday' THEN 1 END) ";
        //    string Weekoff_Day = " COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'W' OR DATENAME(WEEKDAY, d.Date1) = 'Sunday' THEN 1 END) ";
        //    string Absent_Day = " COUNT(CASE WHEN ISNULL(AM_Status, 'A') IN ('A', '-', 'L') AND DATENAME(WEEKDAY, d.Date1) <> 'Sunday' THEN 1 END) ";
        //    if (isweekend == "No")
        //    {
        //        Present_Day = " COUNT(CASE WHEN ISNULL(AM_Status, 'A') NOT IN ('A', '-', 'L') THEN 1 END) ";
        //        Weekoff_Day = " COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'W' THEN 1 END) ";
        //        Absent_Day = " COUNT(CASE WHEN ISNULL(AM_Status, 'A') IN ('A', '-', 'L') THEN 1 END) ";
        //    }
        //    string Total_Day = " DAY(EOMONTH('" + DateTime.Parse(Month).ToString("yyyyMMdd") + "')) ";


        //    string PF = " CASE WHEN ROUND( (((ISNULL(am.Present_Days, 0) * ed.emp_basic) / " + Total_Day + ") +" +
        //                " ((ISNULL(am.Present_Days, 0) * ed.emp_da) / " + Total_Day + ")) * (isnull(SP_PF,0)/100), 2 ) > 1800 THEN 1800.00 ELSE ROUND( " +
        //                " (((ISNULL(am.Present_Days, 0) *ed.emp_basic) / " + Total_Day + ") + ((ISNULL(am.Present_Days, 0) * ed.emp_da) / " +
        //                Total_Day + ")) *(isnull(SP_PF,0)/100), 2 )  END ";
        //    string Esi = " CASE WHEN ISNULL(ed.emp_fixed_salary, 0) + ISNULL(ma.A_OT_Amount, 0) <= 21000 " +
        //        " THEN ROUND(((ISNULL(am.Present_Days, 0) *ed.emp_gross_salary) / " +
        //        " " + Total_Day + ") *(isnull(SP_ESI, 0) / 100), 2) ELSE 0.00 END ";
        //    string E_Basic = " ((ISNULL(am.Present_Days, 0) * ed.emp_basic) / " + Total_Day + ") ";
        //    string E_Hra = " ((ISNULL(am.Present_Days, 0) * ed.emp_hra) / " + Total_Day + ") ";

        //    string E_DA = " ((ISNULL(am.Present_Days, 0) * ed.emp_da) / " + Total_Day + ") ";
        //    string E_Conveyance = " ((ISNULL(am.Present_Days, 0) * ed.emp_conveyance) / " + Total_Day + ") ";
        //    string E_Washing = " ((ISNULL(am.Present_Days, 0) * ed.emp_month_allow) / " + Total_Day + ") ";
        //    string E_Medical = " ((ISNULL(am.Present_Days, 0) * ed.emp_medical) / " + Total_Day + ") ";

        //    if (Policies.ToLower().Equals("daily wages"))
        //    {
        //        Present_Day = " COUNT(CASE WHEN ISNULL(AM_Status, 'A') IN ('P',  'O')  THEN 1 END) ";
        //        Total_Day = " 26 ";
        //        PF = "0";
        //        Esi = "0";
        //        E_Basic = " ((ISNULL(am.Present_Days, 0) * ed.emp_basic) / " + Total_Day + ") ";
        //        E_Hra = " ((ISNULL(am.Present_Days, 0) * ed.emp_hra) / " + Total_Day + ") ";

        //        E_DA = " ((ISNULL(am.Present_Days, 0) * ed.emp_da) / " + Total_Day + ") ";
        //        E_Conveyance = " ((ISNULL(am.Present_Days, 0) * ed.emp_conveyance) / " + Total_Day + ") ";
        //        E_Washing = " ((ISNULL(am.Present_Days, 0) * ed.emp_month_allow) / " + Total_Day + ") ";
        //        E_Medical = " ((ISNULL(am.Present_Days, 0) * ed.emp_medical) / " + Total_Day + ") ";

        //        Update_Query = " update Monthly_Salary_Details set " +
        //            " D_ESI = round(((Total_Salar_Earned - E_Washing - E_OT_Amount - E_Others) * 4) / 100, 0), " +
        //            " D_PF = round(((E_Basic + E_DA) * 25) / 100, 0), " +
        //            " Take_Home = Take_Home + round(((Total_Salar_Earned - E_Washing - E_OT_Amount - E_Others) * 4) / 100, 0) + round(((E_Basic + E_DA) * 25) / 100, 0) " +
        //            " where convert(varchar(6),Paying_Month,112)='" + DateTime.Parse(Month).ToString("yyyyMM") + "' ";
        //    }


        //    GITAPI.dbFunctions.getTable("delete from Monthly_Salary_Details" +
        //        " where convert(varchar(6),Paying_Month,112)=" + DateTime.Parse(Month).ToString("yyyyMM") + "   ");

        //    string query = $@" Declare @ID int
        //                                set @ID=isnull((select max(ID) from Monthly_Salary_Details),0)
        //                            INSERT INTO Monthly_Salary_Details (ID, Emp_Code, Total_Gross, Total_Salary, F_Basic, 
        //                            F_HRA, F_Medical, F_Special, F_Washing,F_Medical_Allowance,F_Travelling_Allowance, F_Incentive,
        //                            F_Monthly_Allow, F_Conveyance,F_Others,F_Education, F_Petrol, F_Mobile, F_Suspence, F_PF, F_ESCI, 
        //                            E_Basic, E_HRA, E_Special,E_Washing, E_Incentive, E_Petrol, E_Mobile, E_Suspence, E_Dressing, E_Conveyance,
        //                            E_Education, E_OT_Amount, E_TA, E_Att_Bonus, E_NightShift, E_Others,E_Medical, D_PF, D_ESI,
        //                            D_Pro_Tax, D_Income_Tax, D_Cateen, D_TDS, D_LOP_Amount, D_Advance, D_LateMin, D_Other1,
        //                            D_Other2, D_Other3, Paid_Date, Account_No, Paying_Mode, Paying_Month, Total_Day, Present_Days,
        //                            Paying_Days, LOP_Days, OT_Hours, Total_Salar_Earned, Total_Deduct, Take_Home, Created_by,
        //                            Created_Date, Status, Emp_Name, Emp_Department, F_DA, E_DA, F_Deduct, Emp_Designation, 
        //                            Fixed_Salary, Pay_Mode, Account_Number, Bank_Name, Bank_Branch, IFCS_Code,Branch_ID,Emp_ID,LOP_min )

        //                            SELECT Row_Number() over (order by ed.emp_code)+@ID,ed.emp_code,
        //                                   ed.emp_gross_salary AS Total_Gross,
        //                                   ed.emp_fixed_salary AS Total_Salary,
        //                                   ed.emp_basic AS F_Basic,
        //                                   ed.emp_hra AS F_HRA,
        //                                   ISNULL(ma.A_Medical_Allow, 0)+ed.emp_medical AS F_Medical,
        //                                   0.00 AS F_Special,
        //                                   0.00 AS F_Washing,
        //                                   ISNULL(ma.A_Medical_Allow, 0) AS F_Medical_Allowance,
        //                                   ISNULL(ma.A_Travel_Allow, 0) AS F_Travelling_Allowance,
        //                                   ISNULL(ma.A_Incentive, 0) AS F_Incentive,
        //                                   0.00 AS F_Monthly_Allow,
        //                                   ISNULL(ma.A_Conveyance, 0)+ed.emp_conveyance AS F_Conveyance,
        //                                   ISNULL(ma.A_Others, 0)+ed.emp_month_allow AS F_Others,
        //                                   ISNULL(ma.A_Arrears, 0) as F_Education,
        //                                   0.00 AS F_Petrol,
        //                                   ISNULL(ma.A_Mobile_Allow, 0) AS F_Mobile,
        //                                   0.00 AS F_Suspence,
        //                                   ed.emp_pf AS F_PF,
        //                                   ed.emp_esi AS F_ESCI,
        //                                   {E_Basic} AS E_Basic,
        //                                   {E_Hra} AS E_HRA,
        //                                   0.00 AS E_Special,
        //                                   {E_Washing} AS E_Washing,
        //                                   ISNULL(ma.A_Incentive, 0) AS E_Incentive,
        //                                   0.00 AS E_Petrol,
        //                                   0.00 AS E_Mobile,
        //                                   0.00 AS E_Suspence,
        //                                   0.00 AS E_Dressing,
        //                                   ISNULL(ma.A_Conveyance, 0) +
        //                                   {E_Conveyance} AS E_Conveyance,
        //                                   ISNULL(ma.A_Arrears, 0) AS E_Education,
        //                                   ISNULL(ma.A_OT_Amount, 0) AS E_OT_Amount,
        //                                   0.00 AS E_TA,
        //                                   ISNULL(ma.A_Att_Bonus, 0) AS E_Att_Bonus,
        //                                   0.00 AS E_NightShift,
        //                                   ISNULL(ma.A_Others, 0)  AS E_Others,
        //                                   ISNULL(ma.A_Medical_Allow, 0) +
        //                                   {E_Medical} as E_Medical,
        //                                    {PF} AS D_PF,
        //                                    {Esi} AS D_ESI,
        //                                   ISNULL(ma.D_Pro_Tax, 0) AS D_Pro_Tax,
        //                                   ISNULL(ma.D_Income_Tax, 0) AS D_Income_Tax,
        //                                   0.00 AS D_Canteen,
        //                                   ISNULL(ma.D_TDS, 0) AS D_TDS,
        //                                   ROUND((({Total_Day} - ISNULL(am.Present_Days, 0)) * ed.emp_fixed_salary) / 
        //                                    {Total_Day}, 2) AS D_LOP_Amount,
        //                                   isnull(ma.D_Advance,0) AS D_Advance,
        //                                   convert(decimal(18,2),round(lop_min,2)*(ed.emp_fixed_salary/30)/isnull(((DATEDIFF(MINUTE, CAST(sh_intime AS TIME), CAST(sh_outtime AS TIME)))),1)) AS D_LateMin,
        //                                   ISNULL(ma.D_Others, 0) AS D_Other1,
        //                                   0.00 AS D_Other2,
        //                                   0.00 AS D_Other3,
        //                                   '{GITAPI.dbFunctions.getdate()}' AS Paid_Date,
        //                                   ed.emp_accout_number AS Account_No,
        //                                   ed.emp_pay_mode AS Paying_Mode,
        //                                   '{DateTime.Parse(Month).ToString("yyyyMMdd")}' AS Paying_Month,
        //                                   {Total_Day} AS Total_Day,
        //                                   ISNULL(am.Present_Days, 0) AS Present_Days,
        //                                   (ISNULL(am.Present_Days, 0)+ISNULL(am.WO, 0)) AS Paying_Days,
        //                                   ({Total_Day} - (ISNULL(am.Present_Days, 0) + ISNULL(am.WO, 0))) AS LOP_Days,
        //                                   0.00 AS OT_Hours,
        //                                   ROUND(( {E_Basic} + {E_Hra} + {E_DA} 
        //                                  + ISNULL(ma.A_Incentive, 0) 
        //                                  + ISNULL(ma.A_Petrol_Allow, 0) 
        //                                  + ISNULL(ma.A_Mobile_Allow, 0) 
        //                                  + ISNULL(ma.A_Att_Bonus, 0) 
        //                                  + (ISNULL(ma.A_Conveyance, 0) + {E_Conveyance} )
        //                                  + (ISNULL(ma.A_Medical_Allow, 0) + {E_Medical} )
        //                                  + ISNULL(ma.A_Arrears, 0) 
        //                                  + ISNULL(ma.A_OT_Amount, 0) 
        //                                  + (ISNULL(ma.A_Others, 0) + {E_Washing} )
        //                                    ), 2) AS Total_Salar_Earned,
        //                                   ({PF} + {Esi} + 
        //                                    ISNULL(ma.D_Pro_Tax, 0) + 
        //                                    ISNULL(ma.D_Income_Tax, 0) + 
        //                                    ISNULL(ma.D_TDS, 0) + 
        //                                    ISNULL(ma.D_Welfare, 0) + 
        //                                    convert(decimal(18,2),round(lop_min,2)*(ed.emp_fixed_salary/30)/isnull(((DATEDIFF(MINUTE, CAST(sh_intime AS TIME), CAST(sh_outtime AS TIME)))),1
        //)) + 
        //                                    ISNULL(ma.D_Advance, 0) + 
        //                                    ISNULL(ma.D_Loan, 0) + 
        //                                    ISNULL(ma.D_Others, 0) ) AS Total_Deduct,
        //                                   ROUND(({E_Basic} + {E_Hra} + {E_DA} +
        //                                    ISNULL(ma.A_Incentive, 0) + 
        //                                    ISNULL(ma.A_Petrol_Allow, 0) + 
        //                                    ISNULL(ma.A_Mobile_Allow, 0) + 
        //                                    ISNULL(ma.A_Att_Bonus, 0) + 
        //                                    (ISNULL(ma.A_Conveyance, 0) +{E_Conveyance} ) +
        //                                    (ISNULL(ma.A_Medical_Allow, 0) + {E_Medical} ) + 
        //                                    ISNULL(ma.A_Arrears, 0) +
        //                                    ISNULL(ma.A_OT_Amount, 0) + 
        //                                    (ISNULL(ma.A_Others, 0) + {E_Washing} ))
        //                                    - ( {PF}  + {Esi} + 
        //                                    ISNULL(ma.D_Pro_Tax, 0) + 
        //                                    ISNULL(ma.D_Income_Tax, 0) + 
        //                                    ISNULL(ma.D_TDS, 0) + 
        //                                    ISNULL(ma.D_Welfare, 0) + 
        //                                    convert(decimal(18,2),round(lop_min,2)*(ed.emp_fixed_salary/30)/isnull(((DATEDIFF(MINUTE, CAST(sh_intime AS TIME), CAST(sh_outtime AS TIME)))),1)) + 
        //                                    ISNULL(ma.D_Advance, 0) + 
        //                                    ISNULL(ma.D_Loan, 0) + 
        //                                    ISNULL(ma.D_Others, 0)
        //                                  ), 2) AS Take_Home,
        //                                   'System' AS Created_by,
        //                                   '{GITAPI.dbFunctions.getdate()}' AS Created_Date,
        //                                   'Active' AS Status,
        //                                   ed.emp_name AS Emp_Name,
        //                                   ed.emp_department AS Emp_Department,
        //                                   ed.emp_da AS F_DA,
        //                                   {E_DA} AS E_DA,
        //                                   ed.emp_f_deduct AS F_Deduct,
        //                                   ed.emp_designation AS Emp_Designation,
        //                                   ed.emp_fixed_salary AS Fixed_Salary,
        //                                   ed.emp_pay_mode AS Pay_Mode,
        //                                   ed.emp_accout_number AS Account_Number,
        //                                   ed.emp_bank_name AS Bank_Name,
        //                                   ed.emp_bank_branch AS Bank_Branch,
        //                                   ed.emp_ifcs_code AS IFCS_Code,ed.emp_branch,ed.Emp_ID,lop_min
        //                            FROM Employee_Details ed
        //                            left outer join Shift_Master on emp_shift=sh_id
        //                            LEFT OUTER JOIN (SELECT  
        //                                e.emp_code AS Emp_Code,e.emp_branch as Branch_ID,e.emp_id as Emp_ID,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'CL' THEN 1 END) AS CL,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') IN ('EL', 'SL') THEN 1 END) AS EL,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'PL' THEN 1 END) AS PL,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'CL/2' THEN 1 END) AS CL_2,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') IN ('EL/2', 'SL/2') THEN 1 END) AS EL_2,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'PL/2' THEN 1 END) AS PL_2,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'CL/LOP' THEN 1 END) AS CL_LOP,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') IN ('EL/LOP', 'SL/LOP') THEN 1 END) AS EL_LOP,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'PL/LOP' THEN 1 END) AS PL_LOP,
        //                                {Weekoff_Day} AS WO,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'H' THEN 1 END) AS PH,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'HF' THEN 1 END) AS HF,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'OT' THEN 1 END) AS OT,
        //                                COUNT(CASE WHEN ISNULL(AM_Status, 'A') = 'OT/2' THEN 1 END) AS OT_2,
        //                                {Present_Day} AS Present_Days,
        //                                {Absent_Day} AS Absent_Days,
        //								(isnull(sum(case when isnull(am_intime,'0')!='0' then (am_latemincome+am_earliargo) else 0 end),0)) as lop_min
        //                            FROM DateSequence_('{DateTime.Parse(From).ToString("yyyyMMdd")}', '{DateTime.Parse(To).ToString("yyyyMMdd")}') d
        //                            CROSS JOIN Employee_Details e
        //                            LEFT JOIN Attendance_Master am ON am.am_date = d.Date1 and am.am_empid=e.emp_id
        //                            WHERE CONVERT(VARCHAR(6), d.Date1, 112)='{DateTime.Parse(Month).ToString("yyyyMM")}'
        //                            GROUP BY e.emp_code,e.emp_branch,e.emp_id) AS am ON ed.emp_code = am.Emp_Code
        //                            and ed.emp_id=am.Emp_ID and am.Branch_ID=ed.emp_branch
        //                            LEFT OUTER JOIN Monthly_Addon ma ON ed.emp_code = ma.Emp_Code 
        //                            LEFT OUTER JOIN Salary_Percentage sp ON ed.emp_category = sp.sp_category
        //                            AND CONVERT(VARCHAR(6), ma.Month, 112)='{DateTime.Parse(Month).ToString("yyyyMM")}'
        //                            WHERE ed.emp_status = 'Active' ";
        //    GITAPI.dbFunctions.getTable(query);

        //    if (!Update_Query.Equals(""))
        //        GITAPI.dbFunctions.getTable(Update_Query);

        //    return "True";

        //}


        [HttpPost]
        public string Send_PaySlip_Email(JObject jsonData)
        {
            dynamic json = jsonData;
            string Month = isnull(json.Month, "");
            string Emp_Code = isnull(json.Emp_Code, "");
            string Branch_Id = isnull(json.Branch_Id, "0");
            string Company = isnull(json.Company, "");
            string PaySlip_Format = isnull(json.PaySlip_Format, "Format1");

            try
            {
                // 1. Get SMTP settings from Mail_Setting table
                DataTable dtMailSetting = GITAPI.dbFunctions.getTable("select * from Mail_Setting" + Company + " where ID=1");

                if (dtMailSetting.Rows.Count == 0)
                {
                    return "Error: No email configuration found. Please set up SMTP settings in Mail Settings.";
                }

                string smtpHost = dtMailSetting.Rows[0]["SMTP_Host"].ToString();
                string smtpPort = dtMailSetting.Rows[0]["SMTP_Port"].ToString();
                string smtpUser = dtMailSetting.Rows[0]["SMTP_User"].ToString();
                string smtpPassword = dtMailSetting.Rows[0]["SMTP_Password"].ToString();
                string senderEmail = dtMailSetting.Rows[0]["Email_From"].ToString();
                string smtpSecurity = dtMailSetting.Rows[0]["SMTP_Security"].ToString();

                // 2. Get employee email from Employee_Details
                DataTable dtEmp = GITAPI.dbFunctions.getTable(
                    "select emp_name, emp_email_id, emp_code from Employee_Details where emp_code='" + Emp_Code + "' and emp_status='Active'");

                if (dtEmp.Rows.Count == 0)
                {
                    return "Error: Employee not found.";
                }

                string recipientEmail = dtEmp.Rows[0]["emp_email_id"].ToString();
                string empName = dtEmp.Rows[0]["emp_name"].ToString();

                if (string.IsNullOrEmpty(recipientEmail))
                {
                    return "Error: Employee '" + empName + "' does not have an email address configured.";
                }

                // 3. Generate PaySlip PDF as byte array
                byte[] pdfBytes = GeneratePaySlipPdf(Month, Emp_Code, Branch_Id, PaySlip_Format);

                if (pdfBytes == null || pdfBytes.Length == 0)
                {
                    return "Error: Failed to generate payslip PDF.";
                }

                // 4. Send email with payslip attachment
                string monthDisplay = DateTime.Parse(Month).ToString("MMMM yyyy");
                string subject = "Pay Slip for " + monthDisplay + " - " + empName;
                string body = "<html><body>" +
                              "<p>Dear " + empName + ",</p>" +
                              "<p>Please find attached your pay slip for the month of <b>" + monthDisplay + "</b>.</p>" +
                              "<p>If you have any queries regarding your payslip, please contact the HR department.</p>" +
                              "<br/><p>Regards,<br/>HR Department</p>" +
                              "</body></html>";

                string result = SendEmailWithAttachment(smtpHost, smtpPort, smtpUser, smtpPassword, senderEmail, smtpSecurity,
                    recipientEmail, subject, body,
                    pdfBytes, "PaySlip_" + monthDisplay.Replace(" ", "_") + "_" + empName.Replace(" ", "_") + ".pdf");

                return result;
            }
            catch (Exception ex)
            {
                return "Error: " + ex.Message;
            }
        }


        [HttpPost]
        public string Send_All_PaySlip_Emails(JObject jsonData)
        {
            dynamic json = jsonData;
            string Month = isnull(json.Month, "");
            string Branch_Id = isnull(json.Branch_Id, "0");
            string Category = isnull(json.Category, "All");
            string Company = isnull(json.Company, "");
            string PaySlip_Format = isnull(json.PaySlip_Format, "Format1");

            try
            {
                // 1. Get SMTP settings from Mail_Setting table
                DataTable dtMailSetting = GITAPI.dbFunctions.getTable("select top 1 * from Mail_Setting");

                if (dtMailSetting.Rows.Count == 0)
                {
                    return "Error: No email configuration found. Please set up SMTP settings in Mail Settings.";
                }

                string smtpHost = dtMailSetting.Rows[0]["SMTP_Host"].ToString();
                string smtpPort = dtMailSetting.Rows[0]["SMTP_Port"].ToString();
                string smtpUser = dtMailSetting.Rows[0]["SMTP_User"].ToString();
                string smtpPassword = dtMailSetting.Rows[0]["SMTP_Password"].ToString();
                string senderEmail = dtMailSetting.Rows[0]["Email_From"].ToString();
                string smtpSecurity = dtMailSetting.Rows[0]["SMTP_Security"].ToString();

                // 2. Get all active employees with email addresses
                string empCondition = " and emp_status='Active' and isnull(emp_email_id,'') != ''";
                if (Branch_Id != "0")
                {
                    empCondition += " and emp_branch='" + Branch_Id + "'";
                }
                if (Category != "All")
                {
                    empCondition += " and emp_category='" + Category + "'";
                }

                DataTable dtEmps = GITAPI.dbFunctions.getTable(
                    "select emp_name, emp_email_id, emp_code from Employee_Details where 0=0" + empCondition);

                if (dtEmps.Rows.Count == 0)
                {
                    return "Error: No employees found with email addresses.";
                }

                int successCount = 0;
                int failCount = 0;
                string errors = "";
                string monthDisplay = DateTime.Parse(Month).ToString("MMMM yyyy");

                foreach (DataRow row in dtEmps.Rows)
                {
                    try
                    {
                        string empCode = row["emp_code"].ToString();
                        string empName = row["emp_name"].ToString();
                        string recipientEmail = row["emp_email_id"].ToString();
                        if (recipientEmail != "")
                        {
                            // Generate PaySlip PDF for this employee
                            byte[] pdfBytes = GeneratePaySlipPdf(Month, empCode, Branch_Id, PaySlip_Format);

                            if (pdfBytes == null || pdfBytes.Length == 0)
                            {
                                failCount++;
                                errors += empName + " (PDF generation failed), ";
                                continue;
                            }

                            string subject = "Pay Slip for " + monthDisplay + " - " + empName;
                            string body = "<html><body>" +
                                          "<p>Dear " + empName + ",</p>" +
                                          "<p>Please find attached your pay slip for the month of <b>" + monthDisplay + "</b>.</p>" +
                                          "<p>If you have any queries regarding your payslip, please contact the HR department.</p>" +
                                          "<br/><p>Regards,<br/>HR Department</p>" +
                                          "</body></html>";

                            string result = SendEmailWithAttachment(smtpHost, smtpPort, smtpUser, smtpPassword, senderEmail, smtpSecurity,
                                recipientEmail, subject, body,
                                pdfBytes, "PaySlip_" + monthDisplay.Replace(" ", "_") + "_" + empName.Replace(" ", "_") + ".pdf");

                            if (result == "Mail Sent")
                            {
                                successCount++;
                            }
                            else
                            {
                                failCount++;
                                errors += empName + " (" + result + "), ";
                            }
                        }
                    }
                    catch (Exception ex)
                    {
                        failCount++;
                        errors += row["emp_name"].ToString() + " (" + ex.Message + "), ";
                    }
                }

                string summary = "Sent: " + successCount + ", Failed: " + failCount;
                if (!string.IsNullOrEmpty(errors))
                {
                    summary += ". Errors: " + errors.TrimEnd(',', ' ');
                }
                return summary;
            }
            catch (Exception ex)
            {
                return "Error: " + ex.Message;
            }
        }


        private byte[] GeneratePaySlipPdf(string Month, string EmpCode, string BranchId, string PaySlipFormat)
        {
            string SQlQuery = "Pr_Get_Print_Monthly_Slip1 '" + DateTime.Parse(Month).ToString("yyyyMMdd") + "','" + EmpCode + "','" + BranchId + "' ";
            DataTable reportData = GITAPI.dbFunctions.getTable(SQlQuery);

            if (reportData.Rows.Count == 0)
                return null;

            ReportDocument oRpt = new ReportDocument();
            try
            {
                if (PaySlipFormat == "Format2")
                {
                    oRpt = new Crystal_Report.Zoho_Payslip();
                }
                else if (PaySlipFormat == "Format3")
                {
                    oRpt = new Crystal_Report.Kayal_Payslip();
                }
                else
                {
                    oRpt = new Crystal_Report.DNC_Payslip();
                }

                oRpt.Database.Tables[0].SetDataSource(reportData);
                Stream st = oRpt.ExportToStream(ExportFormatType.PortableDocFormat);
                byte[] arr = new byte[st.Length];
                st.Read(arr, 0, (int)st.Length);
                return arr;
            }
            finally
            {
                oRpt.Close();
                oRpt.Dispose();
            }
        }


        private string SendEmailWithAttachment(string smtpHost, string smtpPort, string smtpUser, string smtpPassword,
            string senderEmail, string smtpSecurity, string recipientEmail,
            string subject, string body, byte[] attachmentBytes, string attachmentFileName)
        {
            string tempFilePath = "";
            try
            {
                // Save PDF to temp file
                tempFilePath = Path.Combine(Path.GetTempPath(), attachmentFileName);
                File.WriteAllBytes(tempFilePath, attachmentBytes);

                MailMessage mail = new MailMessage();
                SmtpClient SmtpServer = new SmtpClient(smtpHost);
                mail.From = new MailAddress(senderEmail);
                mail.To.Add(recipientEmail);
                mail.Subject = subject;
                mail.Body = body;
                mail.IsBodyHtml = true;

                if (!string.IsNullOrEmpty(tempFilePath))
                {
                    try
                    {
                        if (File.Exists(tempFilePath))
                        {
                            System.Net.Mail.Attachment attachment;
                            attachment = new System.Net.Mail.Attachment(tempFilePath);
                            mail.Attachments.Add(attachment);
                        }
                    }
                    catch (Exception ex)
                    {
                        // Handle exceptions related to file access or attachment issues
                    }
                }

                SmtpServer.Port = int.Parse(smtpPort);

                if (smtpPort == "587")
                {
                    SmtpServer.EnableSsl = true;
                }
                else
                {
                    SmtpServer.EnableSsl = false;
                }

                SmtpServer.UseDefaultCredentials = false;
                SmtpServer.Credentials = new NetworkCredential(senderEmail, smtpPassword);
                SmtpServer.DeliveryMethod = SmtpDeliveryMethod.Network;

                try
                {
                    SmtpServer.Send(mail);
                    dbFunctions.Mail_Logs(smtpHost, smtpPort, senderEmail, recipientEmail, subject, body, attachmentFileName, "System");
                }
                catch (Exception ex)
                {
                    return ex.Message;
                }

                return "Mail Sent";
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            finally
            {
                // Clean up temp file
                try
                {
                    if (!string.IsNullOrEmpty(tempFilePath) && File.Exists(tempFilePath))
                    {
                        File.Delete(tempFilePath);
                    }
                }
                catch { }
            }
        }



    }
}
