import { EmailAddress } from './email-address.model';

/**
 * Contact model representing a single contact from the /contacts API endpoint.
 */
export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  company: string;
  address: Address;
  avatar?: string;
  status: ContactStatus;
  createdAt: string;
  socialLinks?: SocialLinks;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface SocialLinks {
  linkedin?: string;
  twitter?: string;
  facebook?: string;
  instagram?: string;
  github?: string;
}

/**
 * Simplified status enum.
 */
export type ContactStatus = 'active' | 'inactive' | 'lead';

/**
 * Derived model used when we combine a contact with its email addresses
 * for display in the detail panel.
 */
export interface ContactDetail extends Contact {
  emailAddresses: EmailAddress[];
}
