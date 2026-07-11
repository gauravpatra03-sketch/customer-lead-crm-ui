import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { SnackbarService } from '../../core/services/snackbar.service';

export interface Reminder {
  id: number;
  leadId: number;
  leadName: string;
  title: string;
  nextFollowUpDate: string;
  time: string;
  status: string;
}

@Component({
  selector: 'app-reminders',
  templateUrl: './reminders.component.html',
  styleUrls: ['./reminders.component.scss']
})
export class RemindersComponent implements OnInit {
  todayReminders: Reminder[] = [];
  upcomingReminders: Reminder[] = [];
  overdueReminders: Reminder[] = [];

  constructor(
    private apiService: ApiService,
    private snackbarService: SnackbarService
  ) {}

  ngOnInit(): void {
    this.loadReminders();
  }

  loadReminders(): void {
    this.apiService.get<any[]>('/reminders/today').subscribe({
      next: (data) => {
        this.todayReminders = data;
      },
      error: () => {
        this.snackbarService.showError('Failed to load today\'s reminders');
      }
    });

    this.apiService.get<any[]>('/reminders/upcoming').subscribe({
      next: (data) => {
        this.upcomingReminders = data;
      },
      error: () => {
        this.snackbarService.showError('Failed to load upcoming reminders');
      }
    });

    this.apiService.get<any[]>('/reminders/overdue').subscribe({
      next: (data) => {
        this.overdueReminders = data;
      },
      error: () => {
        this.snackbarService.showError('Failed to load overdue reminders');
      }
    });
  }

  markAsComplete(reminder: Reminder): void {
    this.apiService.put(`/followups/${reminder.id}`, { status: 'Completed' }).subscribe({
      next: () => {
        this.snackbarService.showSuccess('Reminder marked as complete');
        this.loadReminders();
      },
      error: () => {
        this.snackbarService.showError('Failed to update reminder');
      }
    });
  }
}
