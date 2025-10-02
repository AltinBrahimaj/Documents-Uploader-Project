import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { LoginDto, LoginResponse, User } from '../interface/login-dto.interface';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);

  private baseUrl = environment.apiUrl;

  private TOKEN_KEY = 'auth_token'; // kyç për localStorage
  private USER_KEY = 'user_data'; // kyç për user data

  // BehaviorSubject për të trackuar user state
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    // Load user data from localStorage on service initialization
    this.loadUserFromStorage();
  }

  // 🔹 Login
  login(dto: LoginDto): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}Auth/login`, dto);
  }

  // 🔹 Handle successful login
  handleLoginSuccess(loginResponse: LoginResponse): void {
    const user: User = {
      username: loginResponse.username,
      roles: loginResponse.roles,
      token: loginResponse.token
    };
    
    this.setToken(loginResponse.token);
    this.setUser(user);
    this.currentUserSubject.next(user);
  }

  // 🔹 Get default redirect path for authenticated users
  getDefaultRedirectPath(): string {
    return '/documents/list';
  }

  // 🔹 Set token në localStorage
  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  // 🔹 Get token nga localStorage
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // 🔹 Clear token (Logout)
  clearToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  // 🔹 Set user data në localStorage
  setUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  // 🔹 Get user data nga localStorage
  getUser(): User | null {
    const userData = localStorage.getItem(this.USER_KEY);
    return userData ? JSON.parse(userData) : null;
  }

  // 🔹 Load user from localStorage
  private loadUserFromStorage(): void {
    const user = this.getUser();
    if (user && this.getToken()) {
      this.currentUserSubject.next(user);
    }
  }

  // 🔹 Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.getUser();
  }

  // 🔹 Check if user has specific role
  hasRole(role: string): boolean {
    const user = this.getUser();
    return user?.roles?.includes(role) || false;
  }

  // 🔹 Check if user is uploader
  isUploader(): boolean {
    return this.hasRole('Uploader');
  }

  // 🔹 Check if user can upload documents
  canUpload(): boolean {
    return this.isUploader();
  }

  // 🔹 Check if user can edit documents
  canEdit(): boolean {
    return this.isUploader();
  }

  // 🔹 Check if user can view documents (all authenticated users can view)
  canView(): boolean {
    return this.isAuthenticated();
  }

  // 🔹 Get current user
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  // 🔹 Logout (backend + localStorage)
  logout(): void {
    this.clearToken();
    this.clearUser();
    this.currentUserSubject.next(null);
    // return this.http.post(`${this.baseUrl}logout`, {});
  }

  // 🔹 Clear user data
  clearUser(): void {
    localStorage.removeItem(this.USER_KEY);
  }

}
