import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ApiService } from '../../../core/services/api.service';
import { SnackbarService } from '../../../core/services/snackbar.service';
import { Note } from '../notes.component';

@Component({
  selector: 'app-note-dialog',
  templateUrl: './note-dialog.component.html',
  styleUrls: ['./note-dialog.component.scss']
})
export class NoteDialogComponent implements OnInit {
  noteForm: FormGroup;
  isEditMode: boolean;
  leads: any[] = [];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<NoteDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { note: Note | null },
    private apiService: ApiService,
    private snackbarService: SnackbarService
  ) {
    this.isEditMode = !!data.note;
    
    this.noteForm = this.fb.group({
      leadId: [data.note?.leadId || null, [Validators.required]],
      note: [data.note?.note || '', [Validators.required, Validators.minLength(5)]]
    });
  }

  ngOnInit(): void {
    this.loadLeads();
  }

  loadLeads(): void {
    this.apiService.get<any[]>('/leads').subscribe({
      next: (data) => {
        this.leads = data;
      }
    });
  }

  onSubmit(): void {
    if (this.noteForm.invalid) {
      this.markFormGroupTouched(this.noteForm);
      return;
    }

    const note: Note = {
      id: this.data.note?.id,
      leadId: this.noteForm.value.leadId,
      leadName: this.getLeadName(this.noteForm.value.leadId),
      note: this.noteForm.value.note,
      createdDate: this.data.note?.createdDate || new Date().toISOString()
    };

    if (this.isEditMode) {
      this.updateNote(note);
    } else {
      this.createNote(note);
    }
  }

  getLeadName(leadId: number): string {
    const lead = this.leads.find(l => l.id === leadId);
    return lead ? lead.customerName : '';
  }

  createNote(note: Note): void {
    this.snackbarService.showSuccess('Note created successfully');
    this.dialogRef.close(note);
  }

  updateNote(note: Note): void {
    if (!note.id) return;
    
    this.snackbarService.showSuccess('Note updated successfully');
    this.dialogRef.close(note);
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  getErrorMessage(controlName: string): string {
    const control = this.noteForm.get(controlName);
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