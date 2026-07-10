import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DarkModeService {
  private darkModeSubject = new BehaviorSubject<boolean>(false);
  public darkMode$ = this.darkModeSubject.asObservable();
  private darkModeKey = 'darkMode';

  constructor() {
    const savedMode = localStorage.getItem(this.darkModeKey);
    if (savedMode) {
      this.darkModeSubject.next(JSON.parse(savedMode));
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.darkModeSubject.next(prefersDark);
    }
    // Apply the resolved mode to <body> on startup so the dark-mode
    // class is present even before the user toggles it.
    this.applyDarkMode(this.darkModeSubject.value);
  }

  toggleDarkMode(): void {
    const currentMode = this.darkModeSubject.value;
    const newMode = !currentMode;
    this.darkModeSubject.next(newMode);
    localStorage.setItem(this.darkModeKey, JSON.stringify(newMode));
    this.applyDarkMode(newMode);
  }

  setDarkMode(isDark: boolean): void {
    this.darkModeSubject.next(isDark);
    localStorage.setItem(this.darkModeKey, JSON.stringify(isDark));
    this.applyDarkMode(isDark);
  }

  isDarkMode(): boolean {
    return this.darkModeSubject.value;
  }

  private applyDarkMode(isDark: boolean): void {
    if (isDark) {
      document.body.classList.add('dark-mode');
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-mode');
      document.body.classList.remove('dark-theme');
    }
  }
}
