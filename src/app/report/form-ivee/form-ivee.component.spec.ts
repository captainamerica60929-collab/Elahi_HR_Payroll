import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormIveeComponent } from './form-ivee.component';

describe('FormIveeComponent', () => {
  let component: FormIveeComponent;
  let fixture: ComponentFixture<FormIveeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormIveeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormIveeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
