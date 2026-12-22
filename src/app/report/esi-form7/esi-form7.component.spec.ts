import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EsiForm7Component } from './esi-form7.component';

describe('EsiForm7Component', () => {
  let component: EsiForm7Component;
  let fixture: ComponentFixture<EsiForm7Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EsiForm7Component ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EsiForm7Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
