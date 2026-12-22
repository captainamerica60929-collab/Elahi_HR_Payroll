import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-salary',
  templateUrl: './salary.component.html',
  styleUrls: ['./salary.component.scss']
})
export class SalaryComponent implements OnInit {
  value=30;
  date='2024-08-04'
  constructor() { }

  ngOnInit(): void {
  }

}
