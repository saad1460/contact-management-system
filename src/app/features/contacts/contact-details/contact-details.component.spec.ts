import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { SimpleChange } from '@angular/core';

import { ContactDetailsComponent } from './contact-details.component';
import { ContactService } from '../../../core/services/contact.service';
import { Contact } from '../../../core/models/contact.model';
import { EmailAddress } from '../../../core/models/email-address.model';

const mockContact: Contact = {
  id: '1',
  firstName: 'Jane',
  lastName: 'Smith',
  phone: '+1 555 000 1111',
  company: 'Acme Corp',
  status: 'active',
  createdAt: '2024-01-15T10:00:00.000Z',
  address: { street: '123 Main St', city: 'Springfield', state: 'IL', zipCode: '62701', country: 'USA' }
};

const mockEmails: EmailAddress[] = [
  { id: 'e1', contactId: '1', email: 'jane@acme.com', label: 'work', isPrimary: true },
  { id: 'e2', contactId: '1', email: 'jane.personal@gmail.com', label: 'personal', isPrimary: false }
];

describe('ContactDetailsComponent', () => {
  let component: ContactDetailsComponent;
  let fixture: ComponentFixture<ContactDetailsComponent>;
  let contactServiceSpy: jasmine.SpyObj<ContactService>;

  beforeEach(async () => {
    contactServiceSpy = jasmine.createSpyObj('ContactService', ['getEmailAddresses']);
    contactServiceSpy.getEmailAddresses.and.returnValue(of(mockEmails));

    await TestBed.configureTestingModule({
      imports: [ContactDetailsComponent],
      providers: [{ provide: ContactService, useValue: contactServiceSpy }]
    }).compileComponents();

    fixture = TestBed.createComponent(ContactDetailsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load email addresses when a contact is provided on init', () => {
    component.contact = mockContact;
    fixture.detectChanges();

    expect(contactServiceSpy.getEmailAddresses).toHaveBeenCalledWith('1');
    expect(component.contactDetail).toBeTruthy();
    expect(component.contactDetail!.emailAddresses.length).toBe(2);
  });

  it('should reload emails when the contact input changes', () => {
    component.contact = mockContact;
    fixture.detectChanges();

    const newContact: Contact = { ...mockContact, id: '2', firstName: 'Bob' };
    component.contact = newContact;
    component.ngOnChanges({
      contact: new SimpleChange(mockContact, newContact, false)
    });

    expect(contactServiceSpy.getEmailAddresses).toHaveBeenCalledWith('2');
  });

  it('should set hasError when email fetch fails', () => {
    contactServiceSpy.getEmailAddresses.and.returnValue(throwError(() => new Error('fail')));
    component.contact = mockContact;
    fixture.detectChanges();

    expect(component.hasError).toBeTrue();
    expect(component.isLoading).toBeFalse();
  });

  it('should format a full address correctly', () => {
    component.contact = mockContact;
    fixture.detectChanges();

    const formatted = component.formatAddress(component.contactDetail!);
    expect(formatted).toBe('123 Main St, Springfield, IL, 62701, USA');
  });

  it('should return empty string for formatAddress when all fields are empty', () => {
    component.contact = mockContact;
    fixture.detectChanges();

    const emptyAddress = { ...component.contactDetail!, address: { street: '', city: '', state: '', zipCode: '', country: '' } };
    expect(component.formatAddress(emptyAddress)).toBe('');
  });

  it('should not load detail when contact input is null', () => {
    component.contact = null;
    fixture.detectChanges();

    expect(contactServiceSpy.getEmailAddresses).not.toHaveBeenCalled();
    expect(component.contactDetail).toBeNull();
  });
});
