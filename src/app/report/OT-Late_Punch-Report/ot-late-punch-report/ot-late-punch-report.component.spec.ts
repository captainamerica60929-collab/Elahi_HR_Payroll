import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OTLatePunchReportComponent } from './ot-late-punch-report.component';

describe('OTLatePunchReportComponent', () => {
  let component: OTLatePunchReportComponent;
  let fixture: ComponentFixture<OTLatePunchReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OTLatePunchReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OTLatePunchReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
