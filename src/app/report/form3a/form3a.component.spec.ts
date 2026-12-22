import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Form3aComponent } from './form3a.component';

describe('Form3aComponent', () => {
  let component: Form3aComponent;
  let fixture: ComponentFixture<Form3aComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Form3aComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(Form3aComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
