import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvanceEntryComponent } from './advance-entry.component';

describe('AdvanceEntryComponent', () => {
  let component: AdvanceEntryComponent;
  let fixture: ComponentFixture<AdvanceEntryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdvanceEntryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdvanceEntryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
