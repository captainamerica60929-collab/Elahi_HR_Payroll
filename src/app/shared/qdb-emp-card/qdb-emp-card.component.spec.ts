import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QdbEmpCardComponent } from './qdb-emp-card.component';

describe('QdbEmpCardComponent', () => {
  let component: QdbEmpCardComponent;
  let fixture: ComponentFixture<QdbEmpCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ QdbEmpCardComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QdbEmpCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
