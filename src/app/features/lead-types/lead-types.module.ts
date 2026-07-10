import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { LeadTypesComponent } from './lead-types.component';
import { LeadTypeDialogComponent } from './lead-type-dialog/lead-type-dialog.component';

const routes: Routes = [
  { 
    path: '', 
    component: LeadTypesComponent
  }
];

@NgModule({
  declarations: [
    LeadTypesComponent,
    LeadTypeDialogComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class LeadTypesModule { }
