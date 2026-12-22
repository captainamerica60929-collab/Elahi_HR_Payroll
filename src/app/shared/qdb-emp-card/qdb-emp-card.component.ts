import { Component, Input } from '@angular/core';

@Component({
  selector: 'qdb-emp-card',
  templateUrl: './qdb-emp-card.component.html',
  styleUrls: ['./qdb-emp-card.component.scss']
})
export class QdbEmpCardComponent {
  @Input() name: string = '';
  @Input() phone: string = '';
  @Input() department: string = '';
  @Input() designation: string = '';
  @Input() photoUrl: string = 'https://via.placeholder.com/70';
  @Input() cardWidth: string = '50px';
}
