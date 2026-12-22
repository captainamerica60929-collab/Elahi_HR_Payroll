import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormIvCComponent } from './form-iv-c.component';

describe('FormIvCComponent', () => {
  let component: FormIvCComponent;
  let fixture: ComponentFixture<FormIvCComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormIvCComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormIvCComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
