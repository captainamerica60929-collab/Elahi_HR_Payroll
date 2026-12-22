import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DropdownModule } from 'primeng/dropdown';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { FileUploadModule } from 'primeng/fileupload';
import { ConfirmDialogModule } from 'primeng/confirmdialog';


import {AutoCompleteModule} from 'primeng/autocomplete';
import { VindropdownComponent } from './vindropdown/vindropdown.component';
import { Vindropdown1Component } from './vindropdown1/vindropdown1.component';
import { VingridComponent } from './vingrid/vingrid.component';
import { VinledgerComponent } from './vinledger/vinledger.component';
import { Vinledger1Component } from './vinledger1/vinledger1.component';
import { QdbCalendarComponent } from './qdb-calendar/qdb-calendar.component';
import { QdbEmpCardComponent } from './qdb-emp-card/qdb-emp-card.component';

@NgModule({
  declarations: [VindropdownComponent, Vindropdown1Component, VingridComponent, VinledgerComponent, 
    QdbCalendarComponent,QdbEmpCardComponent,
    Vinledger1Component],
  imports: [
 
    CommonModule,
    FormsModule,
    DropdownModule,
    RouterModule ,
    FormsModule ,
    HttpClientModule,
    TableModule,
    FileUploadModule,
    ReactiveFormsModule,
    ConfirmDialogModule,
   
    AutoCompleteModule,
    
  ],
  exports: [
    DropdownModule,
    RouterModule ,
    FormsModule ,
    HttpClientModule,
    TableModule,
    FileUploadModule,
    ReactiveFormsModule,
    ConfirmDialogModule,
    QdbEmpCardComponent,
    VindropdownComponent,
    Vindropdown1Component,
    VingridComponent,
    VinledgerComponent,
    Vinledger1Component,
    QdbCalendarComponent
  ],
})
export class SharedModule { }
