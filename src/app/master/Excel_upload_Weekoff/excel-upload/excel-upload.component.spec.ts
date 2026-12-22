import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

import { ExcelUploadComponent } from './excel-upload.component';
import { AppService } from 'src/app/app.service';

describe('ExcelUploadComponent', () => {
  let component: ExcelUploadComponent;
  let fixture: ComponentFixture<ExcelUploadComponent>;

  const appServiceStub = {
    Company: '_1',
    CREATED_BY: 'test-user',
    Server_URL: 'http://localhost:5837/',
    headers: new Headers({ 'Content-Type': 'application/json; charset=utf-8' }),
    back: jasmine.createSpy('back')
  };

  const toastrStub = {
    success: jasmine.createSpy('success'),
    error: jasmine.createSpy('error'),
    warning: jasmine.createSpy('warning')
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ExcelUploadComponent],
      imports: [FormsModule, HttpClientTestingModule],
      providers: [
        { provide: AppService, useValue: appServiceStub },
        { provide: ToastrService, useValue: toastrStub }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExcelUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
