import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ApiService } from '../../../core/services/api.service';
import { SnackbarService } from '../../../core/services/snackbar.service';
import { Followup } from '../follow-ups.component';

@Component({
  selector: 'app-followup-dialog',
  templateUrl: './followup-dialog.component.html',
  styleUrls: ['./followup-dialog.component.scss']
})
export class FollowupDialogComponent implements OnInit {
  followupForm: FormGroup;
  isEditMode: boolean;
  leads: any[] = [];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<FollowupDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { followup: Followup | null },
    private apiService: ApiService,
    private snackbarService: SnackbarService
  ) {
    this.isEditMode = !!data.followup;

    const followup = data.followup;

    this.followupForm = this.fb.group({
      leadId: [followup?.leadId || null, [Validators.required]],
      discussion: [followup?.discussion || '', [Validators.required, Validators.minLength(2)]],
      nextFollowUpDate: [followup?.nextFollowUpDate ? new Date(followup.nextFollowUpDate) : null, [Validators.required]],
      status: [followup?.status || 'FOLLOW_UP', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadLeads();
  }

  loadLeads(): void {
    this.apiService.get<any[]>('/leads').subscribe({
      next: (data) => {
        this.leads = data;
      },
      error: () => {
        this.snackbarService.showError('Failed to load leads');
      }
    });
  }

  onSubmit(): void {
    if (this.followupForm.invalid) {
      this.markFormGroupTouched(this.followupForm);
      return;
    }

    const formValue = this.followupForm.value;

    // Convert Date object to string format for API (preserve local date, no timezone conversion)
    const nextFollowUpDate = formValue.nextFollowUpDate instanceof Date 
      ? this.formatDateToString(formValue.nextFollowUpDate) 
      : formValue.nextFollowUpDate;

    const followup: Followup = {
      id: this.data.followup?.id,
      leadId: formValue.leadId,
      leadName: this.getLeadName(formValue.leadId),
      discussion: formValue.discussion,
      nextFollowUpDate: nextFollowUpDate,
      status: formValue.status
    };

    if (this.isEditMode) {
      this.updateFollowup(followup);
    } else {
      this.createFollowup(followup);
    }
  }

  private formatDateToString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getLeadName(leadId: number): string {
    const lead = this.leads.find(l => l.id === leadId);
    return lead ? lead.customerName : '';
  }

  createFollowup(followup: Followup): void {
    this.snackbarService.showSuccess('Follow-up created successfully');
    this.dialogRef.close(followup);
  }

  updateFollowup(followup: Followup): void {
    if (!followup.id) return;

    this.snackbarService.showSuccess('Follow-up updated successfully');
    this.dialogRef.close(followup);
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  getErrorMessage(controlName: string): string {
    const control = this.followupForm.get(controlName);
    if (!control || !control.touched) {
      return '';
    }

    if (control.hasError('required')) {
      return 'This field is required';
    }

    if (control.hasError('minlength')) {
      return `Minimum length is ${control.errors?.['minlength'].requiredLength} characters`;
    }

    return '';
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
}