import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Contact } from '../../core/models/contact.model';
import { ContactListComponent } from './contact-list/contact-list.component';
import { ContactDetailsComponent } from './contact-details/contact-details.component';

/**
 * ContactsComponent — the top-level page for the /contacts route.
 *
 * Acts as a thin orchestrator between the list and detail panels.
 * It holds the currently selected contact in state and passes it down
 * to the detail component via @Input binding.
 *
 * This is a classic master-detail layout pattern. The parent owns the
 * shared state (selectedContact) while the children remain focused on
 * their own responsibilities.
 */
@Component({
  selector: 'app-contacts',
  standalone: true,
  imports: [CommonModule, ContactListComponent, ContactDetailsComponent],
  templateUrl: './contacts.component.html',
  styleUrl: './contacts.component.scss'
})
export class ContactsComponent {
  selectedContact: Contact | null = null;

  onContactSelected(contact: Contact): void {
    this.selectedContact = contact;
  }
}
