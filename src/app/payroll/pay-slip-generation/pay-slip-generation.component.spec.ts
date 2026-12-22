import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaySlipGenerationComponent } from './pay-slip-generation.component';

describe('PaySlipGenerationComponent', () => {
  let component: PaySlipGenerationComponent;
  let fixture: ComponentFixture<PaySlipGenerationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PaySlipGenerationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PaySlipGenerationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
