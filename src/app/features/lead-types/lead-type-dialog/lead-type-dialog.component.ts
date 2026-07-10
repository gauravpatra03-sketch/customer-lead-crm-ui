import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { LeadType } from '../lead-types.component';

@Component({
  selector: 'app-lead-type-dialog',
  templateUrl: './lead-type-dialog.component.html',
  styleUrls: ['./lead-type-dialog.component.scss']
})
export class LeadTypeDialogComponent {
  leadTypeForm: FormGroup;
  isEditMode: boolean;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<LeadTypeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { leadType: LeadType | null }
  ) {
    this.isEditMode = !!data.leadType;
    
    this.leadTypeForm = this.fb.group({
      name: [data.leadType?.name || '', [Validators.required, Validators.minLength(2)]],
      description: [data.leadType?.description || '', [Validators.required]],
      active: [data.leadType?.active ?? true]
    });
  }

  onSubmit(): void {
    if (this.leadTypeForm.invalid) {
      this.markFormGroupTouched(this.leadTypeForm);
      return;
    }

    const leadType: LeadType = {
      id: this.data.leadType?.id,
      name: this.leadTypeForm.value.name,
      description: this.leadTypeForm.value.description,
      active: this.leadTypeForm.value.active,
      createdDate: this.data.leadType?.createdDate
    };

    this.dialogRef.close(leadType);
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  getErrorMessage(controlName: string): string {
    const control = this.leadTypeForm.get(controlName);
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