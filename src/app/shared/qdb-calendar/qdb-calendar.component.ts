import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-qdb-calendar',
  templateUrl: './qdb-calendar.component.html',
  styleUrls: ['./qdb-calendar.component.scss']
})
export class QdbCalendarComponent implements OnInit, OnChanges {
  @Input() inputData: any[] = [];  // Bind JSON input data
  @Input() inputMonth: number = new Date().getMonth();  // Default to current month
  @Input() inputYear: number = new Date().getFullYear();  // Default to current year
  @Input() cardWidth: string = '320px';  // Default width

  daysOfWeek: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  calendarDays: any[] = [];
  presentCount: number = 0;
  absentCount: number = 0;
  ngOnInit(): void {
    this.renderCalendar(this.inputMonth, this.inputYear);
    this.calculateStatusCounts();
    
    
    

  }
  generateCalendar() {
    // Logic to generate calendar days based on inputMonth and inputYear
    // Ensure that you populate calendarDays with date, status, etc., from inputData

    this.calendarDays = this.inputData.filter(day => {
      const dayDate = new Date(day.Date);
      return (
        dayDate.getMonth() + 1 === this.inputMonth && 
        dayDate.getFullYear() === this.inputYear
      );
    });
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes.inputData || changes.inputMonth || changes.inputYear) {
      this.renderCalendar(this.inputMonth, this.inputYear);
    }
  }

  renderCalendar(month: number, year: number): void {
    this.calendarDays = [];

    // Get the number of days in the month
    const numDays = new Date(year, month + 1, 0).getDate();
    const startDay = new Date(year, month, 1).getDay();

    // Fill the empty days at the beginning of the calendar
    for (let i = 0; i < startDay; i++) {
      this.calendarDays.push({ date: null, status: null });
    }

    // Populate days of the month with data
    for (let day = 1; day <= numDays; day++) {
      const dateStr = `${day.toString().padStart(2, '0')}-${this.getMonthName(month)}`;
      const dayData = this.inputData.find((record: any) => record.Date === dateStr);

      this.calendarDays.push({
        date: day,
        status: dayData?.Status || '',  // Use the status from input data or an empty string
        workMin: dayData?.Minutes || '',  // Use the minutes from input data or an empty string
        punches: dayData?.Punches || '',  // Use the punches from input data or an empty string
      });
      this.calculateStatusCounts();

    }
  }

  getMonthName(month: number): string {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return monthNames[month];
  }

  calculateStatusCounts() {
    this.presentCount = this.calendarDays.filter(day => day.status === 'P').length;
    this.absentCount = this.calendarDays.filter(day => day.status === 'A').length;
}
}
