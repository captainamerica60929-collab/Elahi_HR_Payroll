CREATE   PROCEDURE dbo.usp_Report_Employee_Yearly
    @EmpId INT,
    @Year  INT
AS
BEGIN
    SET NOCOUNT ON;

    IF @EmpId IS NULL OR @EmpId <= 0
    BEGIN
        RAISERROR('Valid Employee ID is required.', 16, 1);
        RETURN;
    END

    IF @Year IS NULL OR @Year < 1950 OR @Year > 2100
    BEGIN
        RAISERROR('Year must be between 1950 and 2100.', 16, 1);
        RETURN;
    END

    IF NOT EXISTS (SELECT 1 FROM Employee_Details WHERE emp_id = @EmpId)
    BEGIN
        RAISERROR('Employee not found.', 16, 1);
        RETURN;
    END

    DECLARE @YearStart     DATE = DATEFROMPARTS(@Year, 1, 1);
    DECLARE @NextYearStart DATE = DATEFROMPARTS(@Year + 1, 1, 1);
    DECLARE @YearEnd       DATE = DATEFROMPARTS(@Year, 12, 31);
    DECLARE @Today         DATE = CAST(GETDATE() AS DATE);
    DECLARE @CurrYear      INT  = YEAR(@Today);
    DECLARE @CurrMonth     INT  = MONTH(@Today);

    DECLARE @EmpDoj        DATE;
    DECLARE @WeekOffName   VARCHAR(50);
    DECLARE @WeekOffDow    INT = 0;

    SELECT
        @EmpDoj = CASE
                    WHEN TRY_CAST(e.emp_doj AS DATE) IS NOT NULL AND TRY_CAST(e.emp_doj AS DATE) > '1900-01-01'
                        THEN TRY_CAST(e.emp_doj AS DATE)
                    ELSE NULL
                  END,
        @WeekOffName = NULLIF(LTRIM(RTRIM(e.Emp_WeekOff)), '')
    FROM Employee_Details e
    WHERE e.emp_id = @EmpId;

    SET @WeekOffDow = CASE LOWER(ISNULL(@WeekOffName, 'sunday'))
        WHEN 'sunday'    THEN 0
        WHEN 'monday'    THEN 1
        WHEN 'tuesday'   THEN 2
        WHEN 'wednesday' THEN 3
        WHEN 'thursday'  THEN 4
        WHEN 'friday'    THEN 5
        WHEN 'saturday'  THEN 6
        ELSE 0
    END;

    SELECT
        CAST(am.am_date AS DATE) AS AttDate,
        UPPER(LTRIM(RTRIM(ISNULL(am.am_status, '')))) AS AttStatus,
        CAST(ISNULL(am.am_leave_type, 0) AS DECIMAL(5,2)) AS LeaveTypeVal,
        ISNULL(am.am_Weekoff, '') AS AmWeekoff,
        ISNULL(am.am_intime, '') AS AmIntime,
        ISNULL(am.am_latemincome, 0) AS LateMin,
        ISNULL(am.am_earliargo, 0) AS EarlyMin,
        CASE WHEN ISNULL(am.am_work_min, 0) > 0 THEN am.am_work_min ELSE 0 END AS WorkMin,
        ISNULL(TRY_CAST(am.am_ot_hours AS DECIMAL(10,2)), 0) AS OtHours
    INTO #EmpAtt
    FROM (
        SELECT
            am.am_date, am.am_status, am.am_leave_type, am.am_Weekoff,
            am.am_intime, am.am_latemincome, am.am_earliargo, am.am_work_min, am.am_ot_hours,
            ROW_NUMBER() OVER (PARTITION BY CAST(am.am_date AS DATE) ORDER BY am.am_id DESC) AS rn
        FROM Attendance_Master am
        WHERE am.am_empid = @EmpId
          AND am.am_date >= @YearStart
          AND am.am_date <  @NextYearStart
          AND am.am_active_status = 'A'
    ) am
    WHERE am.rn = 1;

    DECLARE @HasAttendance BIT = CASE WHEN EXISTS (SELECT 1 FROM #EmpAtt) THEN 1 ELSE 0 END;

    SELECT DISTINCT CAST(h.[Date] AS DATE) AS HolDate
    INTO #YearHol
    FROM Holiday_Details h
    WHERE h.Status = 'A'
      AND h.[Date] >= @YearStart
      AND h.[Date] <  @NextYearStart;

    -- Result Set 1: Employee Header
    SELECT
        e.emp_id, e.emp_code, e.emp_mc_code, e.emp_name,
        e.emp_department, e.emp_designation,
        ISNULL(bm.bm_branch_name, ISNULL(bm.bm_name, e.emp_branch)) AS branch,
        e.emp_category, e.emp_type,
        CASE WHEN @EmpDoj IS NOT NULL THEN FORMAT(@EmpDoj, 'dd/MM/yyyy') ELSE '-' END AS joining_date,
        e.emp_status,
        ISNULL(@WeekOffName, 'Sunday') AS week_off,
        @HasAttendance AS has_attendance
    FROM Employee_Details e
    LEFT JOIN Branch_Master bm ON (bm.bm_code = e.emp_branch OR CAST(bm.bm_id AS VARCHAR(50)) = e.emp_branch)
    WHERE e.emp_id = @EmpId;

    -- Result Set 2: 12 Month Rows
    ;WITH Months AS (
        SELECT MonthNo, MonthName
        FROM (VALUES
            (1,'Jan'),(2,'Feb'),(3,'Mar'),(4,'Apr'),(5,'May'),(6,'Jun'),
            (7,'Jul'),(8,'Aug'),(9,'Sep'),(10,'Oct'),(11,'Nov'),(12,'Dec')
        ) v(MonthNo, MonthName)
    ),
    N1(n) AS (SELECT 1 FROM (VALUES (1),(1),(1),(1),(1),(1),(1),(1),(1),(1)) v(n)),
    N2(n) AS (SELECT 1 FROM N1 a CROSS JOIN N1 b CROSS JOIN N1 c),
    Nums AS (SELECT TOP (DATEDIFF(DAY, @YearStart, @YearEnd) + 1) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) - 1 AS n FROM N2),
    CalDays AS (
        SELECT
            DATEADD(DAY, n, @YearStart) AS CalDate,
            MONTH(DATEADD(DAY, n, @YearStart)) AS MonthNo,
            DATEDIFF(DAY, '19000107', DATEADD(DAY, n, @YearStart)) % 7 AS Dow
        FROM Nums
    ),
    DayEval AS (
        SELECT
            c.MonthNo, c.CalDate,
            CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND c.MonthNo > @CurrMonth) THEN 1 ELSE 0 END AS IsFutureMonth,
            CASE WHEN (@EmpDoj IS NULL OR c.CalDate >= @EmpDoj) AND c.CalDate <= @Today THEN 1 ELSE 0 END AS IsActiveDay,
            CASE WHEN h.HolDate IS NOT NULL THEN 1 ELSE 0 END AS IsHolCal,
            CASE WHEN c.Dow = @WeekOffDow THEN 1 ELSE 0 END AS IsWoCal,
            a.AttStatus, a.LeaveTypeVal, a.AmWeekoff, a.AmIntime,
            a.LateMin, a.EarlyMin, a.WorkMin, a.OtHours
        FROM CalDays c
        LEFT JOIN #EmpAtt a ON a.AttDate = c.CalDate
        LEFT JOIN #YearHol h ON h.HolDate = c.CalDate
    )
    SELECT
        m.MonthNo,
        m.MonthName,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN 1 ELSE 0 END AS IsFuture,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            SUM(CASE WHEN d.IsActiveDay = 1 AND d.IsHolCal = 0 AND d.IsWoCal = 0
                          AND ISNULL(d.AmWeekoff, '') <> 'WeekOff'
                          AND ISNULL(d.AttStatus, '') NOT IN ('H','WOFF','WOF','W OFF','W/OFF','AWOF','W')
                     THEN 1 ELSE 0 END)
        END AS Working_Days,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            CAST(SUM(CASE WHEN d.AttStatus IN ('P', 'PWOF') THEN 1.00
                          WHEN d.AttStatus IN ('CL', 'EL') AND d.LeaveTypeVal = 0.50 AND LTRIM(RTRIM(d.AmIntime)) NOT IN ('', '0', '-') THEN 0.50
                          ELSE 0.00 END) AS DECIMAL(6,2))
        END AS Present,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            CAST(SUM(CASE WHEN d.AttStatus = 'A' AND d.IsWoCal = 0 AND d.IsHolCal = 0 THEN 1.00
                          WHEN d.AttStatus IS NULL AND d.IsActiveDay = 1 AND d.IsWoCal = 0 AND d.IsHolCal = 0 THEN 1.00
                          ELSE 0.00 END) AS DECIMAL(6,2))
        END AS Absent,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            CAST(SUM(CASE WHEN d.AttStatus = 'CL' THEN (CASE WHEN d.LeaveTypeVal > 0 THEN d.LeaveTypeVal ELSE 1.00 END)
                          WHEN d.AttStatus = '.5CL.5EL' THEN 0.50
                          ELSE 0.00 END) AS DECIMAL(6,2))
        END AS CL,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            CAST(SUM(CASE WHEN d.AttStatus = 'EL' THEN (CASE WHEN d.LeaveTypeVal > 0 THEN d.LeaveTypeVal ELSE 1.00 END)
                          WHEN d.AttStatus = '.5CL.5EL' THEN 0.50
                          ELSE 0.00 END) AS DECIMAL(6,2))
        END AS EL,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            CAST(SUM(CASE WHEN d.AttStatus = 'LOP' THEN (CASE WHEN d.LeaveTypeVal > 0 THEN d.LeaveTypeVal ELSE 1.00 END) ELSE 0.00 END) AS DECIMAL(6,2))
        END AS LOP,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            CAST(SUM(CASE WHEN d.AttStatus IN ('OD', 'O.D') THEN 1.00 ELSE 0.00 END) AS DECIMAL(6,2))
        END AS OD,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            CAST(SUM(CASE WHEN d.AttStatus IN ('COF', 'COFF') THEN (CASE WHEN d.LeaveTypeVal > 0 THEN d.LeaveTypeVal ELSE 1.00 END) ELSE 0.00 END) AS DECIMAL(6,2))
        END AS COF,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            CAST(SUM(CASE WHEN d.AttStatus IN ('PL', 'L', 'SL', 'ML') THEN (CASE WHEN d.LeaveTypeVal > 0 THEN d.LeaveTypeVal ELSE 1.00 END) ELSE 0.00 END) AS DECIMAL(6,2))
        END AS Other_Leave,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            SUM(CASE WHEN d.AttStatus = 'H' THEN 1
                     WHEN d.IsHolCal = 1 AND d.IsActiveDay = 1
                          AND ISNULL(d.AttStatus, '') NOT IN ('P','PWOF','CL','EL','.5CL.5EL','LOP','OD','O.D','COF','COFF','PL','L','SL','ML')
                     THEN 1 ELSE 0 END)
        END AS Holidays,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            SUM(CASE WHEN d.AmWeekoff = 'WeekOff' OR d.AttStatus IN ('WOFF','WOF','W OFF','W/OFF','AWOF','W') THEN 1
                     WHEN d.IsWoCal = 1 AND d.IsActiveDay = 1 AND d.IsHolCal = 0
                          AND ISNULL(d.AttStatus, '') NOT IN ('P','PWOF','CL','EL','.5CL.5EL','LOP','OD','O.D','COF','COFF','PL','L','SL','ML','H')
                     THEN 1 ELSE 0 END)
        END AS Week_Offs,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            SUM(CASE WHEN ISNULL(d.LateMin, 0) > 0 THEN 1 ELSE 0 END)
        END AS Late_Days,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            SUM(ISNULL(d.LateMin, 0))
        END AS Late_Minutes,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            SUM(ISNULL(d.EarlyMin, 0))
        END AS Early_Go_Minutes,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            CAST(SUM(ISNULL(d.WorkMin, 0)) AS INT)
        END AS Total_Work_Min,
        CASE WHEN (@Year > @CurrYear) OR (@Year = @CurrYear AND m.MonthNo > @CurrMonth) THEN NULL ELSE
            CAST(SUM(ISNULL(d.OtHours, 0)) AS DECIMAL(10,2))
        END AS OT_Hours
    FROM Months m
    LEFT JOIN DayEval d ON d.MonthNo = m.MonthNo
    GROUP BY m.MonthNo, m.MonthName
    ORDER BY m.MonthNo;

    -- Result Set 3: Leave Balance
    DECLARE @CL_Taken DECIMAL(6,2) = 0;
    DECLARE @EL_Taken DECIMAL(6,2) = 0;

    SELECT
        @CL_Taken = CAST(ISNULL(SUM(CASE WHEN AttStatus = 'CL' THEN LeaveTypeVal ELSE 0 END), 0) AS DECIMAL(6,2)),
        @EL_Taken = CAST(ISNULL(SUM(CASE WHEN AttStatus = 'EL' THEN LeaveTypeVal ELSE 0 END), 0) AS DECIMAL(6,2))
    FROM #EmpAtt;

    SELECT
        CAST(ISNULL(eb.EB_CL_allowed, 0) AS DECIMAL(6,2)) AS CL_Allowed,
        @CL_Taken AS CL_Taken,
        CAST(ISNULL(eb.EB_CL_allowed, 0) - @CL_Taken AS DECIMAL(6,2)) AS CL_Balance,
        CAST(ISNULL(eb.EB_EL_allowed, 0) AS DECIMAL(6,2)) AS EL_Allowed,
        @EL_Taken AS EL_Taken,
        CAST(ISNULL(eb.EB_EL_allowed, 0) - @EL_Taken AS DECIMAL(6,2)) AS EL_Balance
    FROM (SELECT 1 AS Dummy) x
    LEFT JOIN employee_leave_balance eb
        ON eb.EB_employee_id = @EmpId
       AND eb.EB_leave_year  = @Year
       AND eb.EB_Status      = 'A';

    DROP TABLE #EmpAtt;
    DROP TABLE #YearHol;
END
