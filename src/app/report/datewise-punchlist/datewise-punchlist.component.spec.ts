import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatewisePunchlistComponent } from './datewise-punchlist.component';

describe('DatewisePunchlistComponent', () => {
  let component: DatewisePunchlistComponent;
  let fixture: ComponentFixture<DatewisePunchlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DatewisePunchlistComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DatewisePunchlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
