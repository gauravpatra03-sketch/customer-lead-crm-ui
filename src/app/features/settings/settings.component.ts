import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DarkModeService } from '../../core/services/dark-mode.service';
import { SnackbarService } from '../../core/services/snackbar.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent implements OnInit {
  settingsForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private darkModeService: DarkModeService,
    private snackbarService: SnackbarService,
    private notificationService: NotificationService
  ) {
    this.settingsForm = this.fb.group({
      darkMode: [this.darkModeService.isDarkMode()],
      notifications: [true]
    });
  }

  ngOnInit(): void {}

  onSave(): void {
    const darkMode = this.settingsForm.value.darkMode;

    this.darkModeService.setDarkMode(darkMode);

    localStorage.setItem('crmSettings', JSON.stringify(this.settingsForm.value));
    this.snackbarService.showSuccess('Settings saved successfully');
  }

  onReset(): void {
    this.settingsForm.reset({
      darkMode: false,
      notifications: true
    });
    this.darkModeService.setDarkMode(false);
    this.snackbarService.showInfo('Settings reset to default');
  }

  onClearNotifications(): void {
    this.notificationService.clearAll();
    this.snackbarService.showInfo('All notifications cleared');
  }
}
