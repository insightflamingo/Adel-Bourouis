import { Injectable, signal } from '@angular/core';

export interface ToastNotification {
  id: number;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timeoutId?: ReturnType<typeof setTimeout>;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly notifications = signal<ToastNotification[]>([]);

  show(message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info', duration = 3500): void {
    const id = Date.now() + Math.random();
    const timeoutId = setTimeout(() => {
      this.dismiss(id);
    }, duration);

    this.notifications.update((list) => [...list, { id, message, type, timeoutId }]);
  }

  dismiss(id: number): void {
    this.notifications.update((list) => {
      const item = list.find((n) => n.id === id);
      if (item?.timeoutId) {
        clearTimeout(item.timeoutId);
      }
      return list.filter((n) => n.id !== id);
    });
  }
}
