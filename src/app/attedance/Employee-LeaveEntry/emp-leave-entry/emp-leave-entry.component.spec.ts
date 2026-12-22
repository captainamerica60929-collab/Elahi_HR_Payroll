import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmpLeaveEntryComponent } from './emp-leave-entry.component';

describe('EmpLeaveEntryComponent', () => {
  let component: EmpLeaveEntryComponent;
  let fixture: ComponentFixture<EmpLeaveEntryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmpLeaveEntryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmpLeaveEntryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
