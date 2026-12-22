import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatewiseEmployeePunchComponent } from './datewise-employee-punch.component';

describe('DatewiseEmployeePunchComponent', () => {
  let component: DatewiseEmployeePunchComponent;
  let fixture: ComponentFixture<DatewiseEmployeePunchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DatewiseEmployeePunchComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DatewiseEmployeePunchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
