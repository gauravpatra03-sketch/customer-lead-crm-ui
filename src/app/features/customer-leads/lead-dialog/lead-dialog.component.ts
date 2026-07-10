import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ApiService } from '../../../core/services/api.service';
import { SnackbarService } from '../../../core/services/snackbar.service';
import { CustomerLead } from '../customer-leads.component';

@Component({
  selector: 'app-lead-dialog',
  templateUrl: './lead-dialog.component.html',
  styleUrls: ['./lead-dialog.component.scss']
})
export class LeadDialogComponent implements OnInit {
  leadForm: FormGroup;
  isEditMode: boolean;
  leadTypes: any[] = [];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<LeadDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { lead: CustomerLead | null },
    private apiService: ApiService,
    private snackbarService: SnackbarService
  ) {
    this.isEditMode = !!data.lead;
    
    this.leadForm = this.fb.group({
      customerName: [data.lead?.customerName || '', [Validators.required, Validators.minLength(2)]],
      email: [data.lead?.email || '', [Validators.email]],
      mobile: [data.lead?.mobile || '', [Validators.required]],
      alternateMobile: [data.lead?.alternateMobile || ''],
      leadTypeId: [data.lead?.leadTypeId || null, [Validators.required]],
      city: [data.lead?.city || ''],
      address: [data.lead?.address || ''],
      requirement: [data.lead?.requirement || ''],
      leadSource: [data.lead?.leadSource || ''],
      assignedExecutive: [data.lead?.assignedExecutive || ''],
      status: [data.lead?.status || 'NEW', [Validators.required]],
      priority: [data.lead?.priority || 'WARM', [Validators.required]],
      visitDate: [data.lead?.visitDate ? new Date(data.lead.visitDate) : null],
      nextFollowUpDate: [data.lead?.nextFollowUpDate ? new Date(data.lead.nextFollowUpDate) : null],
      discussionDetails: [data.lead?.discussionDetails || '']
    });
  }

  ngOnInit(): void {
    this.loadLeadTypes();
  }

  loadLeadTypes(): void {
    this.apiService.get<any[]>('/lead-types').subscribe({
      next: (data) => {
        this.leadTypes = data;
      }
    });
  }

  onSubmit(): void {
    if (this.leadForm.invalid) {
      this.markFormGroupTouched(this.leadForm);
      return;
    }

    const formValue = this.leadForm.value;

    // Convert Date objects to string format for API (preserve local date, no timezone conversion)
    const visitDate = formValue.visitDate instanceof Date 
      ? this.formatDateToString(formValue.visitDate) 
      : formValue.visitDate;
    
    const nextFollowUpDate = formValue.nextFollowUpDate instanceof Date 
      ? this.formatDateToString(formValue.nextFollowUpDate) 
      : formValue.nextFollowUpDate;

    const lead: CustomerLead = {
      id: this.data.lead?.id,
      ...formValue,
      visitDate: visitDate,
      nextFollowUpDate: nextFollowUpDate
    };

    if (this.isEditMode) {
      this.updateLead(lead);
    } else {
      this.createLead(lead);
    }
  }

  private formatDateToString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  createLead(lead: CustomerLead): void {
    this.apiService.post<CustomerLead>('/leads', lead).subscribe({
      next: () => {
        this.snackbarService.showSuccess('Lead created successfully');
        this.dialogRef.close(true);
      },
      error: () => {
        this.snackbarService.showError('Failed to create lead');
      }
    });
  }

  updateLead(lead: CustomerLead): void {
    if (!lead.id) return;
    
    this.apiService.put<CustomerLead>(`/leads/${lead.id}`, lead).subscribe({
      next: () => {
        this.snackbarService.showSuccess('Lead updated successfully');
        this.dialogRef.close(true);
      },
      error: () => {
        this.snackbarService.showError('Failed to update lead');
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  getErrorMessage(controlName: string): string {
    const control = this.leadForm.get(controlName);
    if (!control || !control.touched) {
      return '';
    }

    if (control.hasError('required')) {
      return 'This field is required';
    }

    if (control.hasError('email')) {
      return 'Please enter a valid email';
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