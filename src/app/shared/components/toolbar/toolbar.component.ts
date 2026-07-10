import { Component, OnInit } from '@angular/core';
import { DarkModeService } from '../../../core/services/dark-mode.service';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { SearchService } from '../../../core/services/search.service';
import { NotificationService, Notification as AppNotification } from '../../../core/services/notification.service';

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatar: string;
  theme: 'light' | 'dark';
}

@Component({
  selector: 'app-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss']
})
export class ToolbarComponent implements OnInit {
  isDarkMode = false;
  sidenav: any;
  
  // User Profile
  userProfile: UserProfile = {
    name: '',
    email: '',
    role: '',
    avatar: '',
    theme: 'light'
  };
  showProfileDialog = false;

  // Notifications
  notifications: AppNotification[] = [];
  unreadNotificationCount = 0;

  constructor(
    private darkModeService: DarkModeService,
    private authService: AuthService,
    private router: Router,
    private searchService: SearchService,
    private notificationService: NotificationService
  ) {
    this.darkModeService.darkMode$.subscribe(isDark => {
      this.isDarkMode = isDark;
    });

    // Subscribe to notification changes
    this.notificationService.notifications$.subscribe((notifications: AppNotification[]) => {
      this.notifications = notifications;
      this.unreadNotificationCount = this.notificationService.getUnreadCount();
    });
  }

  ngOnInit(): void {
    this.loadUserProfile();
    this.loadNotifications();
  }

  // ==================== SIDEBAR & DARK MODE ==================== 

  toggleDarkMode(): void {
    this.darkModeService.toggleDarkMode();
    this.userProfile.theme = this.isDarkMode ? 'dark' : 'light';
    this.saveUserProfile();
  }

  onSearch(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const searchTerm = inputElement.value;
    this.searchService.setSearchTerm(searchTerm);
  }

  getPageTitle(): string {
    const url = this.router.url;
    if (url.includes('dashboard')) return 'Dashboard';
    if (url.includes('customer-leads')) return 'Customer Leads';
    if (url.includes('lead-types')) return 'Lead Types';
    if (url.includes('follow-ups')) return 'Follow-ups';
    if (url.includes('notes')) return 'Notes';
    if (url.includes('reminders')) return 'Reminders';
    if (url.includes('reports')) return 'Reports';
    if (url.includes('settings')) return 'Settings';
    return 'CRM Pro';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  getCurrentUser(): string {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        return user.username || 'executive';
      } catch (e) {
        return 'executive';
      }
    }
    return 'executive';
  }

  getCurrentRole(): string {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        return user.role || 'Executive';
      } catch (e) {
        return 'Executive';
      }
    }
    return 'Executive';
  }

  // ==================== USER PROFILE ====================

  loadUserProfile(): void {
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      try {
        this.userProfile = JSON.parse(savedProfile);
      } catch (e) {
        this.initializeDefaultProfile();
      }
    } else {
      this.initializeDefaultProfile();
    }
  }

  private initializeDefaultProfile(): void {
    this.userProfile = {
      name: this.getCurrentUser(),
      email: 'user@example.com',
      role: this.getCurrentRole(),
      avatar: '',
      theme: this.isDarkMode ? 'dark' : 'light'
    };
    this.saveUserProfile();
  }

  saveUserProfile(): void {
    localStorage.setItem('userProfile', JSON.stringify(this.userProfile));
  }

  openProfileDialog(): void {
    this.showProfileDialog = true;
  }

  closeProfileDialog(): void {
    this.showProfileDialog = false;
  }

  saveProfile(): void {
    this.saveUserProfile();
    this.closeProfileDialog();
  }

  toggleThemePreference(): void {
    this.userProfile.theme = this.userProfile.theme === 'dark' ? 'light' : 'dark';
    this.saveUserProfile();
    this.toggleDarkMode();
  }

  triggerFileInput(): void {
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.userProfile.avatar = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // ==================== NOTIFICATIONS ====================

  loadNotifications(): void {
    // Notifications are now loaded via NotificationService
    this.notifications = this.notificationService.getNotifications() as AppNotification[];
    this.unreadNotificationCount = this.notificationService.getUnreadCount();
  }

  markNotificationAsRead(id: number): void {
    this.notificationService.markAsRead(id);
  }

  markAllNotificationsAsRead(): void {
    this.notificationService.markAllAsRead();
  }

  getNotificationIcon(type: string): string {
    switch (type) {
      case 'lead': return 'person_add';
      case 'note': return 'note';
      case 'followup': return 'event';
      case 'system': return 'info';
      default: return 'notifications';
    }
  }

  getTimeAgo(timestamp: Date): string {
    const now = new Date();
    const diff = now.getTime() - new Date(timestamp).getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    return new Date(timestamp).toLocaleDateString();
  }

  // ==================== NOTIFICATION CREATION ====================

  // Call these methods when actions occur
  notifyLeadCreated(leadName: string): void {
    this.notificationService.addNotification(
      'New Lead Created',
      `Lead "${leadName}" has been added to the system`,
      'lead'
    );
  }

  notifyLeadUpdated(leadName: string): void {
    this.notificationService.addNotification(
      'Lead Updated',
      `Lead "${leadName}" has been updated`,
      'lead'
    );
  }

  notifyLeadDeleted(leadName: string): void {
    this.notificationService.addNotification(
      'Lead Deleted',
      `Lead "${leadName}" has been deleted`,
      'lead'
    );
  }

  notifyNoteAdded(leadName: string): void {
    this.notificationService.addNotification(
      'Note Added',
      `A new note has been added to "${leadName}"`,
      'note'
    );
  }

  notifyNoteUpdated(leadName: string): void {
    this.notificationService.addNotification(
      'Note Updated',
      `Note for "${leadName}" has been updated`,
      'note'
    );
  }

  notifyNoteDeleted(leadName: string): void {
    this.notificationService.addNotification(
      'Note Deleted',
      `Note for "${leadName}" has been deleted`,
      'note'
    );
  }

  notifyFollowupScheduled(leadName: string, date: string): void {
    this.notificationService.addNotification(
      'Follow-up Scheduled',
      `Follow-up scheduled for "${leadName}" on ${date}`,
      'followup'
    );
  }

  notifyFollowupUpdated(leadName: string, date: string): void {
    this.notificationService.addNotification(
      'Follow-up Updated',
      `Follow-up for "${leadName}" on ${date} has been updated`,
      'followup'
    );
  }

  notifyFollowupDeleted(leadName: string, date: string): void {
    this.notificationService.addNotification(
      'Follow-up Deleted',
      `Follow-up for "${leadName}" on ${date} has been deleted`,
      'followup'
    );
  }

  notifyLeadTypeCreated(leadTypeName: string): void {
    this.notificationService.addNotification(
      'Lead Type Created',
      `Lead type "${leadTypeName}" has been created`,
      'system'
    );
  }

  notifyLeadTypeUpdated(leadTypeName: string): void {
    this.notificationService.addNotification(
      'Lead Type Updated',
      `Lead type "${leadTypeName}" has been updated`,
      'system'
    );
  }

  notifyLeadTypeDeleted(leadTypeName: string): void {
    this.notificationService.addNotification(
      'Lead Type Deleted',
      `Lead type "${leadTypeName}" has been deleted`,
      'system'
    );
  }
}
