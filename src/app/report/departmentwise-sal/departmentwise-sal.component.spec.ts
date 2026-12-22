import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentwiseSalComponent } from './departmentwise-sal.component';

describe('DepartmentwiseSalComponent', () => {
  let component: DepartmentwiseSalComponent;
  let fixture: ComponentFixture<DepartmentwiseSalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepartmentwiseSalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DepartmentwiseSalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
