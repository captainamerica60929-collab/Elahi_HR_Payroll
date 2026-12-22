

CREATE   PROCEDURE dbo.usp_Report_Employee_Yearly_Daily
    @EmpId INT,
    @Year  INT,
    @Month INT = NULL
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

    IF @Month IS NOT NULL AND (@Month < 1 OR @Month > 12)
    BEGIN
        RAISERROR('Month must be between 1 and 12.', 16, 1);
        RETURN;
    END

    DECLARE @RangeStart DATE = CASE WHEN @Month IS NOT NULL THEN DATEFROMPARTS(@Year, @Month, 1) ELSE DATEFROMPARTS(@Year, 1, 1) END;
    DECLARE @RangeEnd   DATE = CASE WHEN @Month IS NOT NULL THEN DATEADD(MONTH, 1, @RangeStart) ELSE DATEFROMPARTS(@Year + 1, 1, 1) END;

    ;WITH Dedup AS (
        SELECT
            CAST(am.am_date AS DATE) AS AttDate,
            am.am_shift,
            am.am_shiftid,
            am.am_intime,
            am.am_outtime,
            am.am_status,
            am.am_leave_type,
            ISNULL(am.am_latemincome, 0) AS LateMin,
            ISNULL(am.am_earliargo, 0) AS EarlyMin,
            CAST(ISNULL(am.am_work_min, 0) AS INT) AS WorkMin,
            ISNULL(TRY_CAST(am.am_ot_hours AS DECIMAL(10,2)), 0) AS OtHours,
            ROW_NUMBER() OVER (PARTITION BY CAST(am.am_date AS DATE) ORDER BY am.am_id DESC) AS rn
        FROM Attendance_Master am
        WHERE am.am_empid = @EmpId
          AND am.am_date >= @RangeStart
          AND am.am_date <  @RangeEnd
          AND am.am_active_status = 'A'
    )
    SELECT
        d.AttDate AS Att_Date,
        FORMAT(d.AttDate, 'dd/MM/yyyy') AS Formatted_Date,
        CASE DATEDIFF(DAY, '19000107', d.AttDate) % 7
            WHEN 0 THEN 'Sun'
            WHEN 1 THEN 'Mon'
            WHEN 2 THEN 'Tue'
            WHEN 3 THEN 'Wed'
            WHEN 4 THEN 'Thu'
            WHEN 5 THEN 'Fri'
            WHEN 6 THEN 'Sat'
        END AS Day_Name,
        ISNULL(sm.sh_shiftcode, ISNULL(d.am_shift, '-')) AS Shift_Name,
        ISNULL(NULLIF(LTRIM(RTRIM(d.am_intime)), ''), '-') AS In_Time,
        ISNULL(NULLIF(LTRIM(RTRIM(d.am_outtime)), ''), '-') AS Out_Time,
        d.am_status AS Status,
        d.am_leave_type AS Leave_Days,
        d.LateMin AS Late_Min,
        d.EarlyMin AS Early_Min,
        d.WorkMin AS Work_Min,
        RIGHT('00' + CAST(d.WorkMin / 60 AS VARCHAR(5)), 2) + ':' + RIGHT('00' + CAST(d.WorkMin % 60 AS VARCHAR(2)), 2) AS Work_Hours,
        d.OtHours AS OT_Hours
    FROM Dedup d
    LEFT JOIN Shift_Master sm ON sm.sh_id = d.am_shiftid
    WHERE d.rn = 1
    ORDER BY d.AttDate ASC;
END
