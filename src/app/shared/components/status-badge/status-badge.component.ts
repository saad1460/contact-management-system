import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactStatus } from '../../../core/models/contact.model';

/**
 * StatusBadge renders a small coloured pill indicating a contact's status.
 * Kept as a standalone component so it can be reused anywhere in the app
 * without importing a shared module.
 */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge" [ngClass]="'badge--' + status">
      {{ status | titlecase }}
    </span>
  `,
  styleUrl: './status-badge.component.scss'
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: ContactStatus;
}
