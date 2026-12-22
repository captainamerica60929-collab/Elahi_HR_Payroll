import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WagesSlipComponent } from './wages-slip.component';

describe('WagesSlipComponent', () => {
  let component: WagesSlipComponent;
  let fixture: ComponentFixture<WagesSlipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WagesSlipComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WagesSlipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
