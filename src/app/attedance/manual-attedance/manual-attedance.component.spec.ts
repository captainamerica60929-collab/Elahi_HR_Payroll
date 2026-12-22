import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManualAttedanceComponent } from './manual-attedance.component';

describe('ManualAttedanceComponent', () => {
  let component: ManualAttedanceComponent;
  let fixture: ComponentFixture<ManualAttedanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManualAttedanceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManualAttedanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
