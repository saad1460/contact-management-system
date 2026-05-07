/**
 * EmailAddress model representing a single email entry from the
 * /contacts/{id}/email_addresses endpoint.
 *
 * Assumption: Each email address has a type label (e.g. "work", "personal")
 * and a boolean flag indicating whether it is the primary contact email.
 * The API may not always return `isPrimary` — we default to false if absent.
 */
export interface EmailAddress {
  id: string;
  contactId: string;
  email: string;
  label: EmailLabel;
  isPrimary: boolean;
}

/**
 * Simplified label type. A full implementation would fetch these labels
 * from a /email_labels endpoint to support dynamic label management.
 */
export type EmailLabel = 'work' | 'personal' | 'other';
