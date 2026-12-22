import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CLELMasterComponent } from './cl-el-master.component';

describe('CLELMasterComponent', () => {
  let component: CLELMasterComponent;
  let fixture: ComponentFixture<CLELMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CLELMasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CLELMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
