import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { User } from '../core/interface/login-dto.interface';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header-page.component.html',
  styleUrl: './header-page.component.scss'
})
export class HeaderComponent implements OnInit {
  private authService = inject(AuthService);
  public router = inject(Router);

  currentUser: User | null = null;
  isAuthenticated = false;

  ngOnInit() {
    // Subscribe to user changes
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isAuthenticated = !!user;
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  
  }



  // Role-based navigation methods
  canUpload(): boolean {
    return this.authService.canUpload();
  }

  canView(): boolean {
    return this.authService.canView();
  }

  getCurrentRole(): string {
    return this.authService.canUpload() ? 'Uploader' : 'Viewer';
  }

  navigateToUpload() {
    this.router.navigate(['/documents/upload']);
  }

  navigateToList() {
    this.router.navigate(['/documents/list']);
  }
}
