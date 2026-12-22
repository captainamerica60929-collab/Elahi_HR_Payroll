import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddSalaryPercentageComponent } from './add-salary-percentage.component';

describe('AddSalaryPercentageComponent', () => {
  let component: AddSalaryPercentageComponent;
  let fixture: ComponentFixture<AddSalaryPercentageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddSalaryPercentageComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddSalaryPercentageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
