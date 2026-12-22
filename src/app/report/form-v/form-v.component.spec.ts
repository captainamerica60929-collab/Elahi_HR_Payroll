import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormVComponent } from './form-v.component';

describe('FormVComponent', () => {
  let component: FormVComponent;
  let fixture: ComponentFixture<FormVComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormVComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormVComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
