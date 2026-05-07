import { Component } from '@angular/core';

/**
 * A simple, reusable loading spinner component.
 * Displayed while async data is being fetched.
 */
@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    <div class="spinner-wrapper" role="status" aria-label="Loading">
      <div class="spinner"></div>
      <span class="sr-only">Loading...</span>
    </div>
  `,
  styleUrl: './loading-spinner.component.scss'
})
export class LoadingSpinnerComponent {}
