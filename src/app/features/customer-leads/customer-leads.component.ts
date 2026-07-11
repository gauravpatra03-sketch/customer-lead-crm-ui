import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { SnackbarService } from '../../core/services/snackbar.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { LeadDialogComponent } from './lead-dialog/lead-dialog.component';
import { FilterField } from '../../shared/components/data-table/data-table.component';
import { NotificationService } from '../../core/services/notification.service';

export interface CustomerLead {
  id?: number;
  customerName: string;
  mobile: string;
  alternateMobile?: string;
  email?: string;
  leadTypeId: number;
  city?: string;
  address?: string;
  requirement?: string;
  leadSource?: string;
  assignedExecutive?: string;
  discussionDetails?: string;
  visitDate?: string;
  nextFollowUpDate?: string;
  status: string;
  priority: string;
  createdDate?: string;
}

@Component({
  selector: 'app-customer-leads',
  templateUrl: './customer-leads.component.html',
  styleUrls: ['./customer-leads.component.scss']
})
export class CustomerLeadsComponent implements OnInit {
  leads: CustomerLead[] = [];
  displayedColumns: string[] = ['customerName', 'mobile', 'email', 'city', 'status', 'priority', 'actions'];
  columnHeaders = {
    customerName: 'Name',
    mobile: 'Mobile',
    email: 'Email',
    city: 'City',
    status: 'Status',
    priority: 'Priority',
    actions: 'Actions'
  };
  filterFields: FilterField[] = [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'NEW', label: 'New' },
        { value: 'CONTACTED', label: 'Contacted' },
        { value: 'INTERESTED', label: 'Interested' },
        { value: 'FOLLOW_UP', label: 'Follow Up' },
        { value: 'NEGOTIATION', label: 'Negotiation' },
        { value: 'CLOSED_WON', label: 'Closed Won' },
        { value: 'CLOSED_LOST', label: 'Closed Lost' }
      ]
    },
    {
      key: 'priority',
      label: 'Priority',
      type: 'select',
      options: [
        { value: 'HOT', label: 'Hot' },
        { value: 'WARM', label: 'Warm' },
        { value: 'COLD', label: 'Cold' }
      ]
    },
    { key: 'city', label: 'City', type: 'text' }
  ];

  constructor(
    private apiService: ApiService,
    private dialog: MatDialog,
    private router: Router,
    private route: ActivatedRoute,
    private snackbarService: SnackbarService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadLeads();
  }

  loadLeads(): void {
    this.apiService.get<CustomerLead[]>('/leads').subscribe({
      next: (data) => {
        this.leads = data;
      },
      error: () => {
        this.snackbarService.showError('Failed to load leads');
      }
    });
  }

  onSearch(term: string): void {
    if (term) {
      this.apiService.post<CustomerLead[]>(`/leads/search`, { q: term }).subscribe({
        next: (data) => {
          this.leads = data;
        },
        error: () => {
          this.snackbarService.showError('Search failed');
        }
      });
    } else {
      this.loadLeads();
    }
  }

  addLead(): void {
    const dialogRef = this.dialog.open(LeadDialogComponent, {
      width: '600px',
      data: { lead: null }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.notificationService.addNotification(
          'New Lead Created',
          `Lead "${result.customerName}" has been added to the system`,
          'lead'
        );
        this.loadLeads();
      }
    });
  }

  editLead(lead: CustomerLead): void {
    const dialogRef = this.dialog.open(LeadDialogComponent, {
      width: '600px',
      data: { lead: lead }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.notificationService.addNotification(
          'Lead Updated',
          `Lead "${result.customerName}" has been updated`,
          'lead'
        );
        this.loadLeads();
      }
    });
  }

  viewLead(lead: CustomerLead): void {
    this.router.navigate(['/customer-leads/details', lead.id]);
  }

  exportLeads(): void {
    if (this.leads.length === 0) {
      this.snackbarService.showWarning('No leads to export');
      return;
    }

    const headers = [
      'Name',
      'Mobile',
      'Alternate Mobile',
      'Email',
      'City',
      'Address',
      'Requirement',
      'Lead Source',
      'Assigned Executive',
      'Discussion Details',
      'Status',
      'Priority',
      'Created Date'
    ];

    const csvRows = [headers.join(',')];

    for (const lead of this.leads) {
      const values = [
        this.escapeCsv(lead.customerName || ''),
        this.escapeCsv(lead.mobile || ''),
        this.escapeCsv(lead.alternateMobile || ''),
        this.escapeCsv(lead.email || ''),
        this.escapeCsv(lead.city || ''),
        this.escapeCsv(lead.address || ''),
        this.escapeCsv(lead.requirement || ''),
        this.escapeCsv(lead.leadSource || ''),
        this.escapeCsv(lead.assignedExecutive || ''),
        this.escapeCsv(lead.discussionDetails || ''),
        this.escapeCsv(lead.status || ''),
        this.escapeCsv(lead.priority || ''),
        this.escapeCsv(lead.createdDate || '')
      ];
      csvRows.push(values.join(','));
    }

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const date = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `customer-leads-${date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    this.snackbarService.showSuccess(`Exported ${this.leads.length} leads successfully`);
  }

  private escapeCsv(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  deleteLead(lead: CustomerLead): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Lead',
        message: `Are you sure you want to delete "${lead.customerName}"?`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && lead.id) {
        this.apiService.delete(`/leads/${lead.id}`).subscribe({
          next: () => {
            this.snackbarService.showSuccess('Lead deleted successfully');
            this.notificationService.addNotification(
              'Lead Deleted',
              `Lead "${lead.customerName}" has been deleted`,
              'lead'
            );
            this.loadLeads();
          },
          error: () => {
            this.snackbarService.showError('Failed to delete lead');
          }
        });
      }
    });
  }
}