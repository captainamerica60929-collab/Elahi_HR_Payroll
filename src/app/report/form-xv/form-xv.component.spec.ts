import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormXvComponent } from './form-xv.component';

describe('FormXvComponent', () => {
  let component: FormXvComponent;
  let fixture: ComponentFixture<FormXvComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormXvComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormXvComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
