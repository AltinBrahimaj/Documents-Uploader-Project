import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  // If token exists and this is an API request, add Authorization header
  if (token && isApiRequest(req.url)) {
    const authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next(authReq);
  }

  // For non-API requests or when no token, proceed without modification
  return next(req);
};

// Helper function to determine if this is an API request
function isApiRequest(url: string): boolean {
  // Check if URL contains API patterns
  const apiPatterns = [
    'https://localhost:7090/api/',
    '/api/',
    'localhost:7090'
  ];
  
  return apiPatterns.some(pattern => url.includes(pattern));
}
