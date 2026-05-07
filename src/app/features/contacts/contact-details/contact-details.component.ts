import { Component, OnInit, OnDestroy, OnChanges, SimpleChanges, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';

import { ContactService } from '../../../core/services/contact.service';
import { Contact, ContactDetail, SocialLinks } from '../../../core/models/contact.model';
import { InitialsPipe } from '../../../shared/pipes/initials.pipe';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

/**
 * ContactDetailsComponent
 *
 * Displays the full profile of a selected contact, including:
 * - Avatar / initials
 * - Name, company, status
 * - Phone number
 * - Full address
 * - All associated email addresses
 *
 * Design decision: This component receives a Contact object as an @Input
 * from the parent page. When the input changes, it fetches the email
 * addresses for that contact. This avoids fetching all emails upfront
 * (N+1 problem) and only loads them on demand.
 *
 * Assumption: The /contacts/{id}/email_addresses endpoint is separate from
 * /contacts, so we make a second request when a contact is selected.
 */
@Component({
  selector: 'app-contact-details',
  standalone: true,
  imports: [
    CommonModule,
    InitialsPipe,
    LoadingSpinnerComponent
  ],
  templateUrl: './contact-details.component.html',
  styleUrl: './contact-details.component.scss'
})
export class ContactDetailsComponent implements OnInit, OnChanges, OnDestroy {
  @Input() contact: Contact | null = null;

  private readonly contactService = inject(ContactService);
  private readonly destroy$ = new Subject<void>();
  private emailFetch$ = new Subject<void>();

  contactDetail: ContactDetail | null = null;
  isLoading = false;
  hasError = false;

  ngOnInit(): void {
    if (this.contact) {
      this.loadDetail(this.contact.id);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['contact'] && !changes['contact'].firstChange) {
      const newContact: Contact | null = changes['contact'].currentValue;
      if (newContact) {
        this.loadDetail(newContact.id);
      }
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.emailFetch$.complete();
  }

  private loadDetail(contactId: string): void {
    // Cancel any in-flight email request for the previously selected contact
    this.emailFetch$.next();

    this.isLoading = true;
    this.hasError = false;
    this.contactDetail = null;

    this.contactService
      .getEmailAddresses(contactId)
      .pipe(takeUntil(this.emailFetch$), takeUntil(this.destroy$))
      .subscribe({
        next: emails => {
          if (this.contact) {
            this.contactDetail = { ...this.contact, emailAddresses: emails };
          }
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.hasError = true;
        }
      });
  }

  retry(): void {
    if (this.contact) {
      this.loadDetail(this.contact.id);
    }
  }

  /**
   * Formats a full address into a single readable string.
   * Returns an empty string if no address data is available.
   */
  formatAddress(detail: ContactDetail): string {
    const { street, city, state, zipCode, country } = detail.address;
    const parts = [street, city, state, zipCode, country].filter(Boolean);
    return parts.join(', ');
  }

  hasSocialLinks(links: SocialLinks): boolean {
    return Object.values(links).some(v => !!v);
  }
}
