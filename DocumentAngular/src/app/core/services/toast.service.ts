import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
  public toasts$: Observable<ToastMessage[]> = this.toastsSubject.asObservable();

  private toasts: ToastMessage[] = [];
  private idCounter = 0;

  showSuccess(message: string, duration: number = 4000) {
    this.addToast({
      id: this.generateId(),
      message,
      type: 'success',
      duration,
      timestamp: new Date()
    });
  }

  showError(message: string, duration: number = 6000) {
    this.addToast({
      id: this.generateId(),
      message,
      type: 'error',
      duration,
      timestamp: new Date()
    });
  }

  showInfo(message: string, duration: number = 4000) {
    this.addToast({
      id: this.generateId(),
      message,
      type: 'info',
      duration,
      timestamp: new Date()
    });
  }

  showWarning(message: string, duration: number = 5000) {
    this.addToast({
      id: this.generateId(),
      message,
      type: 'warning',
      duration,
      timestamp: new Date()
    });
  }

  removeToast(id: string) {
    this.toasts = this.toasts.filter(toast => toast.id !== id);
    this.toastsSubject.next([...this.toasts]);
  }

  clearAll() {
    this.toasts = [];
    this.toastsSubject.next([]);
  }

  private addToast(toast: ToastMessage) {
    this.toasts.push(toast);
    this.toastsSubject.next([...this.toasts]);

    // Auto-remove toast after duration
    if (toast.duration && toast.duration > 0) {
      setTimeout(() => {
        this.removeToast(toast.id);
      }, toast.duration);
    }
  }

  private generateId(): string {
    return `toast_${++this.idCounter}_${Date.now()}`;
  }
}
