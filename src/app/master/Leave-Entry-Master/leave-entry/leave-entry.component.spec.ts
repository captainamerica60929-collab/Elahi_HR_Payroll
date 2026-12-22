import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';

import { LeaveEntryComponent } from './leave-entry.component';
import { ToastrService } from 'ngx-toastr';
import { AppService } from 'src/app/app.service';

describe('LeaveEntryComponent', () => {
  let component: LeaveEntryComponent;
  let fixture: ComponentFixture<LeaveEntryComponent>;

  beforeEach(async () => {
    const appServiceStub = {
      T_Date: '2026-06-27',
      T_Date_Time: '2026-06-27 00:00:00',
      branch_id: '1',
      get: jasmine.createSpy('get').and.callFake((url: string) => {
        if (url.includes('get_Employee_Detailsbyid')) {
          return of([{ label: 'John Doe', value: '101' }]);
        }
        return of([{ EB_id: 1 }]);
      })
    };

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [LeaveEntryComponent],
      providers: [
        { provide: ToastrService, useValue: { success: jasmine.createSpy('success'), error: jasmine.createSpy('error'), warning: jasmine.createSpy('warning') } },
        { provide: AppService, useValue: appServiceStub }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LeaveEntryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should populate the employee name from dropdown options when editing', () => {
    component.Employee_Details_Rows = [{ label: 'John Doe', value: '101' }];

    component.onEdit({
      EB_id: 1,
      EB_employee_id: '101',
      EB_leave_year: '2026',
      EB_CL_allowed: 10,
      EB_EL_allowed: 8,
      EB_PH_allowed: 2
    });

    expect(component.add.EB_employee_id).toBe('101');
    expect(component.add.EB_employee_name).toBe('John Doe');
  });
});
