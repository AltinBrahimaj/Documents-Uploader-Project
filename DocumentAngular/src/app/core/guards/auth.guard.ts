import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // First check if user is authenticated
  if (!authService.isAuthenticated()) {
    router.navigate(['/login'], { 
      queryParams: { returnUrl: state.url } 
    });
    return false;
  }

  // Check if route has role requirements
  const allowedRoles = route.data?.['allowedRoles'] as string[] | undefined;
  
  // If no role requirements specified, allow authenticated users
  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }

  // Check if user has any of the required roles
  const hasRequiredRole = allowedRoles.some(role => authService.hasRole(role));
  
  if (hasRequiredRole) {
    return true;
  }

  // User doesn't have required role - redirect to documents list
  router.navigate(['/documents/list']);
  return false;
};
