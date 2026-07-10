import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'lead' | 'note' | 'followup' | 'system';
  read: boolean;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$: Observable<Notification[]> = this.notificationsSubject.asObservable();

  constructor() {
    this.loadNotifications();
  }

  addNotification(title: string, message: string, type: 'lead' | 'note' | 'followup' | 'system' = 'system'): void {
    const notification: Notification = {
      id: Date.now(),
      title,
      message,
      type,
      read: false,
      timestamp: new Date()
    };

    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = [notification, ...currentNotifications];
    
    // Keep only last 50 notifications
    const trimmedNotifications = updatedNotifications.slice(0, 50);
    
    this.notificationsSubject.next(trimmedNotifications);
    this.saveNotifications();
  }

  markAsRead(id: number): void {
    const notifications = this.notificationsSubject.value;
    const updatedNotifications = notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    );
    this.notificationsSubject.next(updatedNotifications);
    this.saveNotifications();
  }

  markAllAsRead(): void {
    const notifications = this.notificationsSubject.value;
    const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
    this.notificationsSubject.next(updatedNotifications);
    this.saveNotifications();
  }

  getUnreadCount(): number {
    return this.notificationsSubject.value.filter(n => !n.read).length;
  }

  getNotifications(): Notification[] {
    return this.notificationsSubject.value;
  }

  clearAll(): void {
    this.notificationsSubject.next([]);
    this.saveNotifications();
  }

  private saveNotifications(): void {
    const notifications = this.notificationsSubject.value;
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }

  private loadNotifications(): void {
    const saved = localStorage.getItem('notifications');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const notifications = parsed.map((n: any) => ({
          ...n,
          timestamp: new Date(n.timestamp)
        }));
        this.notificationsSubject.next(notifications);
      } catch (e) {
        this.notificationsSubject.next([]);
      }
    }
  }
}