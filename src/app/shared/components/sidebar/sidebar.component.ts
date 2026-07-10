import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { DarkModeService } from '../../../core/services/dark-mode.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  isDarkMode = false;
  currentUser: { username: string; role: string } = { username: 'Admin', role: 'Administrator' };

  menuItems = [
    { icon: 'dashboard', label: 'Dashboard', route: '/dashboard' },
    { icon: 'category', label: 'Lead Types', route: '/lead-types' },
    { icon: 'people', label: 'Customer Leads', route: '/customer-leads' },
    { icon: 'event', label: 'Follow-ups', route: '/follow-ups' },
    { icon: 'note', label: 'Notes', route: '/notes' },
    { icon: 'notifications', label: 'Reminders', route: '/reminders' },
    { icon: 'assessment', label: 'Reports', route: '/reports' },
    { icon: 'settings', label: 'Settings', route: '/settings' }
  ];

  constructor(
    private router: Router, 
    private authService: AuthService,
    private darkModeService: DarkModeService
  ) {
    // Initialize dark mode state
    this.isDarkMode = this.darkModeService.isDarkMode();
    
    // Subscribe to dark mode changes
    this.darkModeService.darkMode$.subscribe(isDark => {
      this.isDarkMode = isDark;
    });

    // Load current user
    this.loadCurrentUser();
  }

  navigate(route: string): void {
    this.router.navigate([route]);
  }

  toggleDarkMode(): void {
    this.darkModeService.toggleDarkMode();
  }

  isActiveRoute(route: string): boolean {
    return this.router.url === route || this.router.url.startsWith(route + '/');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  private loadCurrentUser(): void {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        this.currentUser = {
          username: user.username || 'User',
          role: user.role || 'User'
        };
      } catch (e) {
        this.currentUser = { username: 'Admin', role: 'Administrator' };
      }
    } else {
      // Hardcoded default user
      this.currentUser = { username: 'executive', role: 'Executive' };
    }
  }
}
