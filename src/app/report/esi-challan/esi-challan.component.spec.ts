import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EsiChallanComponent } from './esi-challan.component';

describe('EsiChallanComponent', () => {
  let component: EsiChallanComponent;
  let fixture: ComponentFixture<EsiChallanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EsiChallanComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EsiChallanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
