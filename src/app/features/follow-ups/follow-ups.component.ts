import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ApiService } from '../../core/services/api.service';
import { SnackbarService } from '../../core/services/snackbar.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { FollowupDialogComponent } from './followup-dialog/followup-dialog.component';
import { FilterField } from '../../shared/components/data-table/data-table.component';
import { NotificationService } from '../../core/services/notification.service';

export interface Followup {
  id?: number;
  leadId: number;
  leadName?: string;
  discussion: string;
  nextFollowUpDate: string;
  status: string;
  createdDate?: string;
}

@Component({
  selector: 'app-follow-ups',
  templateUrl: './follow-ups.component.html',
  styleUrls: ['./follow-ups.component.scss']
})
export class FollowUpsComponent implements OnInit {
  followups: Followup[] = [];
  displayedColumns: string[] = ['leadName', 'discussion', 'nextFollowUpDate', 'status', 'actions'];
  columnHeaders = {
    leadName: 'Lead',
    discussion: 'Discussion',
    nextFollowUpDate: 'Next Follow-up',
    status: 'Status',
    actions: 'Actions'
  };
  filterFields: FilterField[] = [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'PENDING', label: 'Pending' },
        { value: 'COMPLETED', label: 'Completed' },
        { value: 'CANCELLED', label: 'Cancelled' }
      ]
    }
  ];

  constructor(
    private apiService: ApiService,
    private dialog: MatDialog,
    private snackbarService: SnackbarService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadFollowups();
  }

  loadFollowups(): void {
    this.apiService.get<Followup[]>('/followups').subscribe({
      next: (data) => {
        this.followups = data;
      },
      error: () => {
        this.snackbarService.showError('Failed to load follow-ups');
      }
    });
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(FollowupDialogComponent, {
      width: '500px',
      data: { followup: null }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.createFollowup(result);
      }
    });
  }

  openEditDialog(followup: Followup): void {
    const dialogRef = this.dialog.open(FollowupDialogComponent, {
      width: '500px',
      data: { followup }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.updateFollowup(result);
      }
    });
  }

  deleteFollowup(followup: Followup): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Follow-up',
        message: `Are you sure you want to delete this follow-up?`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && followup.id) {
        this.apiService.delete(`/followups/${followup.id}`).subscribe({
          next: () => {
            this.snackbarService.showSuccess('Follow-up deleted successfully');
            this.notificationService.addNotification(
              'Follow-up Deleted',
              `Follow-up for "${followup.leadName}" on ${followup.nextFollowUpDate} has been deleted`,
              'followup'
            );
            this.loadFollowups();
          },
          error: () => {
            this.snackbarService.showError('Failed to delete follow-up');
          }
        });
      }
    });
  }

  createFollowup(followup: Followup): void {
    this.apiService.post<Followup>('/followups', followup).subscribe({
      next: () => {
        this.snackbarService.showSuccess('Follow-up created successfully');
        this.notificationService.addNotification(
          'Follow-up Scheduled',
          `Follow-up scheduled for "${followup.leadName}" on ${followup.nextFollowUpDate}`,
          'followup'
        );
        this.loadFollowups();
      },
      error: () => {
        this.snackbarService.showError('Failed to create follow-up');
      }
    });
  }

  updateFollowup(followup: Followup): void {
    if (!followup.id) return;
    
    this.apiService.put<Followup>(`/followups/${followup.id}`, followup).subscribe({
      next: () => {
        this.snackbarService.showSuccess('Follow-up updated successfully');
        this.notificationService.addNotification(
          'Follow-up Updated',
          `Follow-up for "${followup.leadName}" on ${followup.nextFollowUpDate} has been updated`,
          'followup'
        );
        this.loadFollowups();
      },
      error: () => {
        this.snackbarService.showError('Failed to update follow-up');
      }
    });
  }
}
