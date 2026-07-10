import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ApiService } from '../../core/services/api.service';
import { SnackbarService } from '../../core/services/snackbar.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { LeadTypeDialogComponent } from './lead-type-dialog/lead-type-dialog.component';
import { FilterField } from '../../shared/components/data-table/data-table.component';
import { NotificationService } from '../../core/services/notification.service';

export interface LeadType {
  id?: number;
  name: string;
  description?: string;
  active?: boolean;
  createdDate?: string;
}

@Component({
  selector: 'app-lead-types',
  templateUrl: './lead-types.component.html',
  styleUrls: ['./lead-types.component.scss']
})
export class LeadTypesComponent implements OnInit {
  leadTypes: LeadType[] = [];
  displayedColumns: string[] = ['name', 'description', 'createdDate', 'actions'];
  columnHeaders = {
    name: 'Name',
    description: 'Description',
    createdDate: 'Created',
    actions: 'Actions'
  };
  filterFields: FilterField[] = [
    { key: 'name', label: 'Name', type: 'text' },
    {
      key: 'active',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'true', label: 'Active' },
        { value: 'false', label: 'Inactive' }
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
    this.loadLeadTypes();
  }

  loadLeadTypes(): void {
    this.apiService.get<LeadType[]>('/lead-types').subscribe({
      next: (data) => {
        this.leadTypes = data;
      },
      error: (error) => {
        this.snackbarService.showError('Failed to load lead types');
      }
    });
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(LeadTypeDialogComponent, {
      width: '500px',
      data: { leadType: null }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.createLeadType(result);
      }
    });
  }

  openEditDialog(leadType: LeadType): void {
    const dialogRef = this.dialog.open(LeadTypeDialogComponent, {
      width: '500px',
      data: { leadType }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.updateLeadType(result);
      }
    });
  }

  deleteLeadType(leadType: LeadType): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Lead Type',
        message: `Are you sure you want to delete "${leadType.name}"?`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && leadType.id) {
        this.apiService.delete(`/lead-types/${leadType.id}`).subscribe({
          next: () => {
            this.snackbarService.showSuccess('Lead type deleted successfully');
            this.notificationService.addNotification(
              'Lead Type Deleted',
              `Lead type "${leadType.name}" has been deleted`,
              'system'
            );
            this.loadLeadTypes();
          },
          error: () => {
            this.snackbarService.showError('Failed to delete lead type');
          }
        });
      }
    });
  }

  createLeadType(leadType: LeadType): void {
    this.apiService.post<LeadType>('/lead-types', leadType).subscribe({
      next: () => {
        this.snackbarService.showSuccess('Lead type created successfully');
        this.notificationService.addNotification(
          'Lead Type Created',
          `Lead type "${leadType.name}" has been created`,
          'system'
        );
        this.loadLeadTypes();
      },
      error: (err) => {
        this.snackbarService.showError(err?.error?.message || 'Failed to create lead type');
      }
    });
  }

  updateLeadType(leadType: LeadType): void {
    if (!leadType.id) return;
    
    this.apiService.put<LeadType>(`/lead-types/${leadType.id}`, leadType).subscribe({
      next: () => {
        this.snackbarService.showSuccess('Lead type updated successfully');
        this.notificationService.addNotification(
          'Lead Type Updated',
          `Lead type "${leadType.name}" has been updated`,
          'system'
        );
        this.loadLeadTypes();
      },
      error: (err) => {
        this.snackbarService.showError(err?.error?.message || 'Failed to update lead type');
      }
    });
  }
}
