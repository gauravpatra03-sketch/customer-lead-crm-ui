import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  dashboardStats: any = {
    totalLeads: 0,
    activeLeads: 0,
    convertedLeads: 0,
    pendingFollowups: 0,
    todayFollowups: 0,
    overdueFollowups: 0
  };

  recentLeads: any[] = [];
  recentFollowups: any[] = [];
  isLoading: boolean = true;
  hasError: boolean = false;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    this.hasError = false;

    this.apiService.get<any>('/dashboard/stats').subscribe({
      next: (data) => {
        this.dashboardStats = data;
      },
      error: (error) => {
        console.error('Error loading dashboard stats:', error);
        this.hasError = true;
      }
    });

    this.apiService.get<any[]>('/leads/recent').subscribe({
      next: (data) => {
        this.recentLeads = data;
      },
      error: (error) => {
        console.error('Error loading recent leads:', error);
        this.hasError = true;
      }
    });

    this.apiService.get<any[]>('/followups/recent').subscribe({
      next: (data) => {
        this.recentFollowups = data;
      },
      error: (error) => {
        console.error('Error loading recent followups:', error);
        this.hasError = true;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  refreshDashboard(): void {
    this.loadDashboardData();
  }

  viewAllLeads(): void {
    // Navigation will be handled by parent component
  }

  viewAllFollowups(): void {
    // Navigation will be handled by parent component
  }

  getStatusClass(status: string): string {
    const statusMap: any = {
      'NEW': 'status-new',
      'CONTACTED': 'status-contacted',
      'INTERESTED': 'status-interested',
      'FOLLOW UP': 'status-followup',
      'NEGOTIATION': 'status-negotiation',
      'VISIT SCHEDULED': 'status-visit',
      'CLOSED WON': 'status-won',
      'CLOSED LOST': 'status-lost',
      'NOT INTERESTED': 'status-not-interested'
    };
    return statusMap[status] || 'status-default';
  }

  getPriorityClass(priority: string): string {
    const priorityMap: any = {
      'HOT': 'priority-hot',
      'WARM': 'priority-warm',
      'COLD': 'priority-cold',
      'NOT CUSTOMER': 'priority-not-customer'
    };
    return priorityMap[priority] || 'priority-default';
  }
}