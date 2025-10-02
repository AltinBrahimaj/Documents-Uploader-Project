import { Injectable } from '@angular/core';

export interface ConfirmationOptions {
  title: string;
  text?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  type?: 'warning' | 'error' | 'success' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmationService {

  showConfirmation(options: ConfirmationOptions): Promise<boolean> {
    return new Promise((resolve) => {
      this.createModal(options, resolve);
    });
  }

  private createModal(options: ConfirmationOptions, resolve: (value: boolean) => void) {
    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'swal-overlay';
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = `swal-modal swal-${options.type || 'warning'}`;
    
    // Create content
    modal.innerHTML = `
      <div class="swal-header">
        <div class="swal-icon swal-icon-${options.type || 'warning'}">
          ${this.getIcon(options.type || 'warning')}
        </div>
        <h2 class="swal-title">${options.title}</h2>
      </div>
      ${options.text ? `<div class="swal-text">${options.text}</div>` : ''}
      <div class="swal-actions">
        <button class="swal-button swal-button-cancel" type="button">
          ${options.cancelButtonText || 'Cancel'}
        </button>
        <button class="swal-button swal-button-confirm" type="button">
          ${options.confirmButtonText || 'Yes, delete it!'}
        </button>
      </div>
    `;

    // Add event listeners
    const cancelBtn = modal.querySelector('.swal-button-cancel') as HTMLButtonElement;
    const confirmBtn = modal.querySelector('.swal-button-confirm') as HTMLButtonElement;

    cancelBtn.onclick = () => {
      this.closeModal(overlay);
      resolve(false);
    };

    confirmBtn.onclick = () => {
      this.closeModal(overlay);
      resolve(true);
    };

    // Close on overlay click
    overlay.onclick = (e) => {
      if (e.target === overlay) {
        this.closeModal(overlay);
        resolve(false);
      }
    };

    // Close on Escape key
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.closeModal(overlay);
        resolve(false);
        document.removeEventListener('keydown', handleEscape);
      }
    };
    document.addEventListener('keydown', handleEscape);

    // Add styles
    this.addStyles();

    // Append to DOM
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Focus confirm button
    setTimeout(() => confirmBtn.focus(), 100);
  }

  private closeModal(overlay: HTMLElement) {
    overlay.classList.add('swal-fade-out');
    setTimeout(() => {
      if (overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
    }, 200);
  }

  private getIcon(type: string): string {
    switch (type) {
      case 'warning':
        return '⚠️';
      case 'error':
        return '❌';
      case 'success':
        return '✅';
      case 'info':
        return 'ℹ️';
      default:
        return '⚠️';
    }
  }

  private addStyles() {
    if (document.getElementById('swal-styles')) return;

    const style = document.createElement('style');
    style.id = 'swal-styles';
    style.textContent = `
      .swal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        opacity: 1;
        transition: opacity 0.2s ease;
      }

      .swal-overlay.swal-fade-out {
        opacity: 0;
      }

      .swal-modal {
        background: white;
        border-radius: 12px;
        padding: 24px;
        max-width: 400px;
        min-width: 300px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
        text-align: center;
        transform: scale(1);
        transition: transform 0.2s ease;
      }

      .swal-overlay.swal-fade-out .swal-modal {
        transform: scale(0.8);
      }

      .swal-header {
        margin-bottom: 20px;
      }

      .swal-icon {
        font-size: 48px;
        margin-bottom: 16px;
        line-height: 1;
      }

      .swal-title {
        font-size: 18px;
        font-weight: 600;
        color: #333;
        margin: 0;
        line-height: 1.4;
      }

      .swal-text {
        color: #666;
        font-size: 14px;
        margin-bottom: 24px;
        line-height: 1.5;
      }

      .swal-actions {
        display: flex;
        gap: 12px;
        justify-content: center;
      }

      .swal-button {
        padding: 10px 20px;
        border: none;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .swal-button-cancel {
        background: #f3f4f6;
        color: #374151;
      }

      .swal-button-cancel:hover {
        background: #e5e7eb;
      }

      .swal-button-confirm {
        background: #ef4444;
        color: white;
      }

      .swal-button-confirm:hover {
        background: #dc2626;
      }

      .swal-button:focus {
        outline: 2px solid #3b82f6;
        outline-offset: 2px;
      }

      @media (max-width: 480px) {
        .swal-modal {
          margin: 20px;
          min-width: unset;
          max-width: calc(100vw - 40px);
        }
        
        .swal-actions {
          flex-direction: column;
        }
        
        .swal-button {
          width: 100%;
        }
      }
    `;
    document.head.appendChild(style);
  }
}

