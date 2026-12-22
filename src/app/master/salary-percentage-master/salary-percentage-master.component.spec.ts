import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaryPercentageMasterComponent } from './salary-percentage-master.component';

describe('SalaryPercentageMasterComponent', () => {
  let component: SalaryPercentageMasterComponent;
  let fixture: ComponentFixture<SalaryPercentageMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalaryPercentageMasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SalaryPercentageMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
