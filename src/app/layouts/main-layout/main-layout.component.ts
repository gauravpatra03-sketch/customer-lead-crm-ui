import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { DarkModeService } from '../../core/services/dark-mode.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-main-layout',
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  isDarkMode = false;
  private darkModeSubscription: Subscription;

  constructor(
    private authService: AuthService,
    private darkModeService: DarkModeService
  ) {
    // Subscribe to dark mode changes
    this.darkModeSubscription = this.darkModeService.darkMode$.subscribe(isDark => {
      this.isDarkMode = isDark;
    });
  }

  ngOnInit(): void {
    // Initialize dark mode
    this.isDarkMode = this.darkModeService.isDarkMode();
  }

  ngOnDestroy(): void {
    if (this.darkModeSubscription) {
      this.darkModeSubscription.unsubscribe();
    }
  }

  toggleDarkMode(): void {
    this.darkModeService.toggleDarkMode();
  }
}
