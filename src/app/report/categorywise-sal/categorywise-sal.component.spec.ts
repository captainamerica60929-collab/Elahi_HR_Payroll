import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CategorywiseSalComponent } from './categorywise-sal.component';

describe('CategorywiseSalComponent', () => {
  let component: CategorywiseSalComponent;
  let fixture: ComponentFixture<CategorywiseSalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CategorywiseSalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CategorywiseSalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
