import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';

import { UtilitiesRoutingModule } from './utilities-routing.module';
import { UtilitiesComponent } from './utilities.component';


@NgModule({
  declarations: [UtilitiesComponent,
],
  imports: [
    CommonModule,
    UtilitiesRoutingModule,
    SharedModule,
  ]
})
export class UtilitiesModule { }
