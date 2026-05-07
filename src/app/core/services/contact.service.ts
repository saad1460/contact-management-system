import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { Contact, ContactDetail } from '../models/contact.model';
import { EmailAddress } from '../models/email-address.model';
import { environment } from '../../../environments/environment';

/**
 * ContactService is the single point of contact (pun intended) for all
 * API interactions related to contacts and their email addresses.
 *
 * Design decision: We keep both /contacts and /contacts/{id}/email_addresses
 * calls in one service because they are tightly related. In a larger app with
 * many more resources, we might split these into ContactService and
 * EmailAddressService, each extending a base ApiService.
 *
 * Error handling: Errors are caught at the service level and re-thrown as
 * typed errors. A full implementation would use a centralised error handler
 * (see error.interceptor.ts) and display user-friendly toast notifications.
 * For now we let the component handle the error state.
 */
@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  /**
   * Fetches the full list of contacts.
   * The API returns an array — we map it to our internal Contact model.
   */
  getContacts(): Observable<Contact[]> {
    return this.http.get<Contact[]>(`${this.baseUrl}/contacts`).pipe(
      map(contacts => contacts.map(c => this.mapContact(c))),
      catchError(err => {
        // Simplified: just re-throw. Full implementation would log to a
        // monitoring service (e.g. Sentry) and return a typed AppError.
        console.error('[ContactService] Failed to fetch contacts', err);
        throw err;
      })
    );
  }

  /**
   * Fetches email addresses for a specific contact.
   */
  getEmailAddresses(contactId: string): Observable<EmailAddress[]> {
    return this.http
      .get<EmailAddress[]>(`${this.baseUrl}/contacts/${contactId}/email_addresses`)
      .pipe(
        map(emails => emails.map(e => this.mapEmailAddress(e))),
        catchError(err => {
          console.error(`[ContactService] Failed to fetch emails for contact ${contactId}`, err);
          // Return empty array so the detail view still renders without emails
          return of([]);
        })
      );
  }

  /**
   * Fetches a single contact by ID combined with its email addresses.
   * Uses forkJoin so both requests fire in parallel.
   *
   * Assumption: There is no GET /contacts/{id} endpoint, so we fetch the
   * full list and filter. A real API would have a dedicated endpoint.
   * If a /contacts/{id} endpoint exists, replace the getContacts() call below.
   */
  getContactDetail(contactId: string): Observable<ContactDetail> {
    return forkJoin({
      contacts: this.getContacts(),
      emails: this.getEmailAddresses(contactId)
    }).pipe(
      map(({ contacts, emails }) => {
        const contact = contacts.find(c => c.id === contactId);
        if (!contact) {
          throw new Error(`Contact with id ${contactId} not found`);
        }
        return { ...contact, emailAddresses: emails };
      })
    );
  }

  // ---------------------------------------------------------------------------
  // Private mapping helpers
  // These exist to decouple the UI from the raw API shape. If the API changes
  // its field names, we only update these mappers — not every component.
  // ---------------------------------------------------------------------------

  private mapContact(raw: any): Contact {
    return {
      id: raw.id,
      firstName: raw.firstName ?? raw.first_name ?? '',
      lastName: raw.lastName ?? raw.last_name ?? '',
      phone: raw.phone ?? '',
      company: raw.company ?? '',
      avatar: raw.avatar ?? raw.avatarUrl ?? undefined,
      status: raw.status ?? 'active',
      createdAt: raw.createdAt ?? raw.created_at ?? '',
      address: {
        street: raw.address?.street ?? raw.street ?? '',
        city: raw.address?.city ?? raw.city ?? '',
        state: raw.address?.state ?? raw.state ?? '',
        zipCode: raw.address?.zipCode ?? raw.address?.zip_code ?? raw.zipCode ?? '',
        country: raw.address?.country ?? raw.country ?? ''
      },
      socialLinks: raw.socialLinks ? {
        linkedin: raw.socialLinks.linkedin ?? undefined,
        twitter: raw.socialLinks.twitter ?? undefined,
        facebook: raw.socialLinks.facebook ?? undefined,
        instagram: raw.socialLinks.instagram ?? undefined,
        github: raw.socialLinks.github ?? undefined
      } : undefined
    };
  }

  private mapEmailAddress(raw: any): EmailAddress {
    return {
      id: raw.id,
      contactId: raw.contactId ?? raw.contact_id ?? '',
      email: raw.email ?? '',
      label: raw.label ?? 'work',
      isPrimary: raw.isPrimary ?? raw.is_primary ?? false
    };
  }
}
