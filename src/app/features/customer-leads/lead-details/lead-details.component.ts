import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { SnackbarService } from '../../../core/services/snackbar.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { LeadDialogComponent } from '../lead-dialog/lead-dialog.component';
import { CustomerLead } from '../customer-leads.component';

@Component({
  selector: 'app-lead-details',
  templateUrl: './lead-details.component.html',
  styleUrls: ['./lead-details.component.scss']
})
export class LeadDetailsComponent implements OnInit {
  lead: CustomerLead | null = null;
  followups: any[] = [];
  notes: any[] = [];
  leadId: number = 0;
  leadTypes: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private snackbarService: SnackbarService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.leadId = +(this.route.snapshot.paramMap.get('id') ?? '0') || 0;
    this.loadLeadDetails();
    this.loadFollowups();
    this.loadNotes();
    this.loadLeadTypes();
  }

  loadLeadDetails(): void {
    this.apiService.get<CustomerLead>(`/leads/${this.leadId}`).subscribe({
      next: (data) => {
        this.lead = data;
      },
      error: () => {
        this.snackbarService.showError('Failed to load lead details');
      }
    });
  }

  loadFollowups(): void {
    this.apiService.get<any[]>(`/leads/${this.leadId}/followups`).subscribe({
      next: (data) => {
        this.followups = data;
      }
    });
  }

  loadNotes(): void {
    this.apiService.get<any[]>(`/leads/${this.leadId}/notes`).subscribe({
      next: (data) => {
        this.notes = data;
      }
    });
  }

  loadLeadTypes(): void {
    this.apiService.get<any[]>('/lead-types').subscribe({
      next: (data) => {
        this.leadTypes = data;
      },
      error: () => {
        // Silently fail - lead types are optional for display
      }
    });
  }

  getLeadTypeName(leadTypeId: number): string {
    const leadType = this.leadTypes.find(lt => lt.id === leadTypeId);
    return leadType ? leadType.name : '';
  }

  openWhatsApp(): void {
    if (!this.lead) return;
    
    const message = `Hello ${this.lead.customerName}, I'm following up regarding your inquiry.`;
    const phone = this.lead.mobile.replace(/\D/g, '');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  }

  deleteLead(): void {
    if (!this.lead) return;

    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Lead',
        message: `Are you sure you want to delete "${this.lead.customerName}"?`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.apiService.delete(`/leads/${this.leadId}`).subscribe({
          next: () => {
            this.snackbarService.showSuccess('Lead deleted successfully');
            this.router.navigate(['/customer-leads']);
          },
          error: () => {
            this.snackbarService.showError('Failed to delete lead');
          }
        });
      }
    });
  }

  editLead(): void {
    if (!this.lead) return;
    
    const dialogRef = this.dialog.open(LeadDialogComponent, {
      width: '600px',
      data: { lead: this.lead }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadLeadDetails();
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/customer-leads']);
  }
}