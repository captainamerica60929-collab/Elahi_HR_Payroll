import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DateWiseLeaveComponent } from './date-wise-leave.component';

describe('DateWiseLeaveComponent', () => {
  let component: DateWiseLeaveComponent;
  let fixture: ComponentFixture<DateWiseLeaveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DateWiseLeaveComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DateWiseLeaveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
