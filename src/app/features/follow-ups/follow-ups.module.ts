import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { FollowUpsComponent } from './follow-ups.component';
import { FollowupDialogComponent } from './followup-dialog/followup-dialog.component';

const routes: Routes = [
  { path: '', component: FollowUpsComponent }
];

@NgModule({
  declarations: [
    FollowUpsComponent,
    FollowupDialogComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class FollowUpsModule { }
