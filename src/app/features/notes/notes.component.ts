import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ApiService } from '../../core/services/api.service';
import { SnackbarService } from '../../core/services/snackbar.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { NoteDialogComponent } from './note-dialog/note-dialog.component';
import { FilterField } from '../../shared/components/data-table/data-table.component';
import { NotificationService } from '../../core/services/notification.service';

export interface Note {
  id?: number;
  leadId: number;
  leadName?: string;
  note: string;
  createdDate: string;
}

@Component({
  selector: 'app-notes',
  templateUrl: './notes.component.html',
  styleUrls: ['./notes.component.scss']
})
export class NotesComponent implements OnInit {
  notes: Note[] = [];
  displayedColumns: string[] = ['leadName', 'note', 'createdDate', 'actions'];
  columnHeaders = {
    leadName: 'Lead',
    note: 'Note',
    createdDate: 'Created',
    actions: 'Actions'
  };
  filterFields: FilterField[] = [
    { key: 'leadName', label: 'Lead', type: 'text' }
  ];

  constructor(
    private apiService: ApiService,
    private dialog: MatDialog,
    private snackbarService: SnackbarService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadNotes();
  }

  loadNotes(): void {
    this.apiService.get<Note[]>('/notes').subscribe({
      next: (data) => {
        this.notes = data;
      },
      error: () => {
        this.snackbarService.showError('Failed to load notes');
      }
    });
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(NoteDialogComponent, {
      width: '500px',
      data: { note: null }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.createNote(result);
      }
    });
  }

  openEditDialog(note: Note): void {
    const dialogRef = this.dialog.open(NoteDialogComponent, {
      width: '500px',
      data: { note }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.updateNote(result);
      }
    });
  }

  deleteNote(note: Note): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Note',
        message: 'Are you sure you want to delete this note?',
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && note.id) {
        this.apiService.delete(`/notes/${note.id}`).subscribe({
          next: () => {
            this.snackbarService.showSuccess('Note deleted successfully');
            this.notificationService.addNotification(
              'Note Deleted',
              `Note for "${note.leadName}" has been deleted`,
              'note'
            );
            this.loadNotes();
          },
          error: () => {
            this.snackbarService.showError('Failed to delete note');
          }
        });
      }
    });
  }

  createNote(note: Note): void {
    this.apiService.post<Note>('/notes', note).subscribe({
      next: () => {
        this.snackbarService.showSuccess('Note created successfully');
        this.notificationService.addNotification(
          'Note Added',
          `A new note has been added to "${note.leadName}"`,
          'note'
        );
        this.loadNotes();
      },
      error: () => {
        this.snackbarService.showError('Failed to create note');
      }
    });
  }

  updateNote(note: Note): void {
    if (!note.id) return;
    
    this.apiService.put<Note>(`/notes/${note.id}`, note).subscribe({
      next: () => {
        this.snackbarService.showSuccess('Note updated successfully');
        this.notificationService.addNotification(
          'Note Updated',
          `Note for "${note.leadName}" has been updated`,
          'note'
        );
        this.loadNotes();
      },
      error: () => {
        this.snackbarService.showError('Failed to update note');
      }
    });
  }
}
