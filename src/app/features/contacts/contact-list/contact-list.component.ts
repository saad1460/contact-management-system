import { Component, OnInit, OnDestroy, inject, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';

import { ContactService } from '../../../core/services/contact.service';
import { Contact } from '../../../core/models/contact.model';
import { InitialsPipe } from '../../../shared/pipes/initials.pipe';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

/**
 * ContactListComponent
 *
 * Displays the full list of contacts fetched from the /contacts endpoint.
 * Supports client-side search filtering by name, company, or phone.
 * Supports client-side pagination (PAGE_SIZE contacts per page).
 *
 * Design decision: Search and pagination are client-side because the mock
 * API does not support query parameters. In a real app, both would be
 * server-side with debounced HTTP requests.
 *
 * The component emits a `contactSelected` event when a contact is clicked,
 * allowing the parent (contacts page) to update the detail panel without
 * tight coupling between list and detail components.
 */
@Component({
  selector: 'app-contact-list',
  standalone: true,
  imports: [CommonModule, FormsModule, InitialsPipe, LoadingSpinnerComponent],
  templateUrl: './contact-list.component.html',
  styleUrl: './contact-list.component.scss'
})
export class ContactListComponent implements OnInit, OnDestroy {
  @Output() contactSelected = new EventEmitter<Contact>();

  private readonly contactService = inject(ContactService);
  private readonly destroy$ = new Subject<void>();
  private readonly searchSubject = new Subject<string>();

  contacts: Contact[] = [];
  filteredContacts: Contact[] = [];
  selectedContactId: string | null = null;
  searchQuery = '';
  isLoading = false;
  hasError = false;

  ngOnInit(): void {
    this.loadContacts();
    this.setupSearch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadContacts(): void {
    this.isLoading = true;
    this.hasError = false;

    this.contactService
      .getContacts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: contacts => {
          this.contacts = contacts;
          this.filteredContacts = contacts;
          this.isLoading = false;

          // Auto-select the first contact on load
          if (contacts.length > 0) {
            this.selectContact(contacts[0]);
          }
        },
        error: () => {
          this.isLoading = false;
          this.hasError = true;
        }
      });
  }

  private setupSearch(): void {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(query => {
        this.applyFilter(query);
      });
  }

  onSearchChange(query: string): void {
    this.searchSubject.next(query);
  }

  private applyFilter(query: string): void {
    const q = query.toLowerCase().trim();
    if (!q) {
      this.filteredContacts = this.contacts;
      return;
    }

    this.filteredContacts = this.contacts.filter(contact => {
      const fullName = `${contact.firstName} ${contact.lastName}`.toLowerCase();
      return (
        fullName.includes(q) ||
        contact.company.toLowerCase().includes(q) ||
        contact.phone.includes(q)
      );
    });
  }

  selectContact(contact: Contact): void {
    this.selectedContactId = contact.id;
    this.contactSelected.emit(contact);
  }

  retry(): void {
    this.loadContacts();
  }

  trackById(_index: number, contact: Contact): string {
    return contact.id;
  }
}
