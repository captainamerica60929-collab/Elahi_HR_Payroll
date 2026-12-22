import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QdbCalendarComponent } from './qdb-calendar.component';

describe('QdbCalendarComponent', () => {
  let component: QdbCalendarComponent;
  let fixture: ComponentFixture<QdbCalendarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ QdbCalendarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QdbCalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
