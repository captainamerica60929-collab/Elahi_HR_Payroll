import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EpfChallanComponent } from './epf-challan.component';

describe('EpfChallanComponent', () => {
  let component: EpfChallanComponent;
  let fixture: ComponentFixture<EpfChallanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EpfChallanComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EpfChallanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
