import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonthlyAttendenceComponent } from './monthly-attendence.component';

describe('MonthlyAttendenceComponent', () => {
  let component: MonthlyAttendenceComponent;
  let fixture: ComponentFixture<MonthlyAttendenceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MonthlyAttendenceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MonthlyAttendenceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
