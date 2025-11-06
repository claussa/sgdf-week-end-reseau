import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error) => {
      let message = 'An error occurred';

      if (error.error?.message) {
        message = error.error.message;
      } else if (error.message) {
        message = error.message;
      }

      // Check if this is a Supabase authentication error
      const isAuthError =
        error.status === 401 ||
        error.status === 403 ||
        message.toLowerCase().includes('jwt') ||
        message.toLowerCase().includes('unauthorized') ||
        message.toLowerCase().includes('invalid claim') ||
        message.toLowerCase().includes('session') ||
        message.toLowerCase().includes('not authenticated');

      console.log('Error interceptor:', error);
      console.log('Error interceptor:', isAuthError);

      if (isAuthError) {
        // Clear local storage (Supabase stores auth data here)
        localStorage.clear();

        // Clear session storage as well
        sessionStorage.clear();

        // Redirect to login page
        router.navigate(['/login']);

        // Show authentication error message
        snackBar.open('Your session has expired. Please log in again.', 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      } else {
        // Show user-friendly error message for non-auth errors
        snackBar.open(message, 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }

      return throwError(() => error);
    })
  );
};
