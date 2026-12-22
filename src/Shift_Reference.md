### Additional Requirement: Shift ID Mapping Through Attendance_Details and Shift_Master

The employee's assigned **Shift ID is available in the `Attendance_Details` table**.

Use this relationship to retrieve shift information:

`Attendance_Details` → `Shift_Master`

#### Required SQL Mapping

- Get the employee's attendance record from `Attendance_Details`.
- Read the Shift ID stored in `Attendance_Details`.
- Join that Shift ID with the corresponding Shift ID in `Shift_Master`.
- Retrieve the actual shift name, shift start time and shift end time from `Shift_Master`.

Use the actual column names available in the existing database. Do not assume or create new column names.

Conceptual SQL:

```sql
SELECT
    AD.*,
    SM.*
FROM Attendance_Details AD
INNER JOIN Shift_Master SM
    ON AD.<ShiftID_Column> = SM.<ShiftID_Column>
```

#### Late Comers

Display:
- Employee ID
- Employee Name
- Attendance Date
- Shift ID
- Shift Name
- Shift In Time (from Shift_Master)
- Actual Punch In Time (from attendance punch records)
- Late Minutes

Calculate late minutes by comparing the actual first IN punch against the shift start time retrieved using the Shift ID in Attendance_Details.

#### Early Going

Display:
- Employee ID
- Employee Name
- Attendance Date
- Shift ID
- Shift Name
- Shift In Time
- Shift Out Time (from Shift_Master)
- Actual Punch In Time
- Actual Punch Out Time
- Early Going Minutes

Calculate early going by comparing the actual last OUT punch against the shift end time retrieved using the Shift ID in Attendance_Details.

#### Important Validation Rules

1. Attendance_Details is the source of truth for the employee's assigned shift on that attendance date.
2. Do not retrieve the employee's current shift from Employee_Details or another master table instead of using the attendance record.
3. Always match the Attendance_Details Shift ID with Shift_Master.
4. Ensure the correct attendance date is used.
5. Handle NULL or invalid Shift IDs without silently assigning another shift.
6. Handle overnight shifts where the shift end time falls on the following calendar date.
7. Ensure the join does not create duplicate employee attendance records.
8. Use the existing punch calculation rules for first IN and last OUT.

**Expected Result:** When HR/Admin clicks Late Comers or Early Going, the grid must display the exact shift assigned in Attendance_Details, the corresponding shift timings from Shift_Master, and the actual employee punch timings. The late/early calculation must be based on these values.