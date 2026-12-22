import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExcelUploadLeaveentryComponent } from './excel-upload-leaveentry.component';

describe('ExcelUploadLeaveentryComponent', () => {
  let component: ExcelUploadLeaveentryComponent;
  let fixture: ComponentFixture<ExcelUploadLeaveentryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExcelUploadLeaveentryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExcelUploadLeaveentryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
