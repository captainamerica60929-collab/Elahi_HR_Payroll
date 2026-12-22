import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OTReportComponent } from './ot-report.component';

describe('OTReportComponent', () => {
  let component: OTReportComponent;
  let fixture: ComponentFixture<OTReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OTReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OTReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
