import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyAttedanceDetailsComponent } from './daily-attedance-details.component';

describe('DailyAttedanceDetailsComponent', () => {
  let component: DailyAttedanceDetailsComponent;
  let fixture: ComponentFixture<DailyAttedanceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DailyAttedanceDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DailyAttedanceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
