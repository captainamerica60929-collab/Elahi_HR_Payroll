import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdditionalSalaryComponent } from './additional-salary.component';

describe('AdditionalSalaryComponent', () => {
  let component: AdditionalSalaryComponent;
  let fixture: ComponentFixture<AdditionalSalaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdditionalSalaryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdditionalSalaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
