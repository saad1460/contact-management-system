import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/**
 * Global HTTP error interceptor.
 *
 * Current implementation: logs the error and re-throws it so individual
 * services/components can handle it as needed.
 *
 * Full production implementation would:
 * - Map HTTP status codes to user-friendly messages
 * - Dispatch to a global notification/toast service
 * - Handle 401 by redirecting to login
 * - Handle 403 by showing a permission-denied screen
 * - Handle 503/network errors with a retry strategy (using RxJS retryWhen)
 * - Send error details to a monitoring service (e.g. Sentry, Datadog)
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred. Please try again.';

      if (error.status === 0) {
        // Network error or server unreachable
        message = 'Unable to reach the server. Please check your connection.';
      } else if (error.status === 404) {
        message = 'The requested resource was not found.';
      } else if (error.status >= 500) {
        message = 'A server error occurred. Please try again later.';
      }

      console.error(`[HTTP ${error.status}] ${message}`, error);

      return throwError(() => ({ status: error.status, message }));
    })
  );
};
