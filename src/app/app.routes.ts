import { Routes } from '@angular/router';
import { ShellComponent } from './layout/shell/shell.component';

/**
 * Application routes.
 *
 * The ShellComponent wraps all authenticated routes and provides the
 * sidebar + topbar layout. Child routes render inside the shell's
 * <router-outlet>.
 *
 * Simplified: There is no authentication guard here. A full implementation
 * would add an AuthGuard (canActivate) to the shell route that redirects
 * unauthenticated users to a /login page.
 */
export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      {
        path: 'contacts',
        loadComponent: () =>
          import('./features/contacts/contacts.component').then(
            m => m.ContactsComponent
          )
      },
      {
        path: '',
        redirectTo: 'contacts',
        pathMatch: 'full'
      }
    ]
  },
  {
    // Catch-all: redirect unknown routes to contacts
    path: '**',
    redirectTo: 'contacts'
  }
];
