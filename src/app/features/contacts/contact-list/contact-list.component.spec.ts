import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { ContactListComponent } from './contact-list.component';
import { ContactService } from '../../../core/services/contact.service';
import { Contact } from '../../../core/models/contact.model';

const mockContacts: Contact[] = [
  {
    id: '1',
    firstName: 'Jane',
    lastName: 'Smith',
    phone: '+1 555 000 1111',
    company: 'Acme Corp',
    status: 'active',
    createdAt: '2024-01-15T10:00:00.000Z',
    address: { street: '123 Main St', city: 'Springfield', state: 'IL', zipCode: '62701', country: 'USA' }
  },
  {
    id: '2',
    firstName: 'Bob',
    lastName: 'Jones',
    phone: '+1 555 222 3333',
    company: 'Beta Ltd',
    status: 'lead',
    createdAt: '2024-02-10T00:00:00.000Z',
    address: { street: '99 Oak Ave', city: 'Austin', state: 'TX', zipCode: '78701', country: 'USA' }
  }
];

describe('ContactListComponent', () => {
  let component: ContactListComponent;
  let fixture: ComponentFixture<ContactListComponent>;
  let contactServiceSpy: jasmine.SpyObj<ContactService>;

  beforeEach(async () => {
    contactServiceSpy = jasmine.createSpyObj('ContactService', ['getContacts']);
    contactServiceSpy.getContacts.and.returnValue(of(mockContacts));

    await TestBed.configureTestingModule({
      imports: [ContactListComponent],
      providers: [{ provide: ContactService, useValue: contactServiceSpy }]
    }).compileComponents();

    fixture = TestBed.createComponent(ContactListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load contacts on init', () => {
    expect(component.contacts.length).toBe(2);
    expect(component.filteredContacts.length).toBe(2);
    expect(component.isLoading).toBeFalse();
  });

  it('should auto-select the first contact on load', () => {
    expect(component.selectedContactId).toBe('1');
  });

  it('should emit contactSelected when a contact is clicked', () => {
    spyOn(component.contactSelected, 'emit');
    component.selectContact(mockContacts[1]);
    expect(component.contactSelected.emit).toHaveBeenCalledWith(mockContacts[1]);
    expect(component.selectedContactId).toBe('2');
  });

  it('should filter contacts by name', fakeAsync(() => {
    component.searchQuery = 'bob';
    component.onSearchChange('bob');
    tick(300); // debounce
    expect(component.filteredContacts.length).toBe(1);
    expect(component.filteredContacts[0].firstName).toBe('Bob');
  }));

  it('should filter contacts by company', fakeAsync(() => {
    component.onSearchChange('acme');
    tick(300);
    expect(component.filteredContacts.length).toBe(1);
    expect(component.filteredContacts[0].company).toBe('Acme Corp');
  }));

  it('should show all contacts when search is cleared', fakeAsync(() => {
    component.onSearchChange('bob');
    tick(300);
    component.onSearchChange('');
    tick(300);
    expect(component.filteredContacts.length).toBe(2);
  }));

  it('should set hasError to true when the API call fails', () => {
    contactServiceSpy.getContacts.and.returnValue(throwError(() => new Error('Network error')));
    component.retry();
    expect(component.hasError).toBeTrue();
    expect(component.isLoading).toBeFalse();
  });

  it('should return contact id from trackById', () => {
    expect(component.trackById(0, mockContacts[0])).toBe('1');
  });
});
