import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MissPunchComponent } from './miss-punch.component';

describe('MissPunchComponent', () => {
  let component: MissPunchComponent;
  let fixture: ComponentFixture<MissPunchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MissPunchComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MissPunchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
