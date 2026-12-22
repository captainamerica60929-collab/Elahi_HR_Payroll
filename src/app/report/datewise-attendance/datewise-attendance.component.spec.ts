import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatewiseAttendanceComponent } from './datewise-attendance.component';

describe('DatewiseAttendanceComponent', () => {
  let component: DatewiseAttendanceComponent;
  let fixture: ComponentFixture<DatewiseAttendanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DatewiseAttendanceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DatewiseAttendanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
