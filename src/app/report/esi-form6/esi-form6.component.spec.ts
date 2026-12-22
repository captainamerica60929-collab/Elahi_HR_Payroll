import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EsiForm6Component } from './esi-form6.component';

describe('EsiForm6Component', () => {
  let component: EsiForm6Component;
  let fixture: ComponentFixture<EsiForm6Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EsiForm6Component ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EsiForm6Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
