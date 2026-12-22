import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormIvfComponent } from './form-ivf.component';

describe('FormIvfComponent', () => {
  let component: FormIvfComponent;
  let fixture: ComponentFixture<FormIvfComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormIvfComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormIvfComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
