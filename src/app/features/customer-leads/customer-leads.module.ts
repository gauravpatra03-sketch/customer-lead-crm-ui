import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { CustomerLeadsComponent } from './customer-leads.component';
import { LeadDialogComponent } from './lead-dialog/lead-dialog.component';
import { LeadDetailsComponent } from './lead-details/lead-details.component';

const routes: Routes = [
  { path: '', component: CustomerLeadsComponent },
  { path: 'add', component: LeadDialogComponent },
  { path: 'edit/:id', component: LeadDialogComponent },
  { path: 'details/:id', component: LeadDetailsComponent }
];

@NgModule({
  declarations: [
    CustomerLeadsComponent,
    LeadDialogComponent,
    LeadDetailsComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class CustomerLeadsModule { }
