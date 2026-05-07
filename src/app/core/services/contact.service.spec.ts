import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ContactService } from './contact.service';
import { environment } from '../../../environments/environment';

describe('ContactService', () => {
  let service: ContactService;
  let httpMock: HttpTestingController;

  const mockContacts = [
    {
      id: '1',
      firstName: 'Jane',
      lastName: 'Smith',
      phone: '+1 555 000 1111',
      company: 'Acme Corp',
      avatar: null,
      status: 'active',
      createdAt: '2024-01-15T10:00:00.000Z',
      address: {
        street: '123 Main St',
        city: 'Springfield',
        state: 'IL',
        zipCode: '62701',
        country: 'USA'
      }
    }
  ];

  const mockEmails = [
    {
      id: 'e1',
      contactId: '1',
      email: 'jane.smith@acme.com',
      label: 'work',
      isPrimary: true
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ContactService]
    });

    service = TestBed.inject(ContactService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getContacts()', () => {
    it('should fetch and map contacts from the API', () => {
      service.getContacts().subscribe(contacts => {
        expect(contacts.length).toBe(1);
        expect(contacts[0].id).toBe('1');
        expect(contacts[0].firstName).toBe('Jane');
        expect(contacts[0].lastName).toBe('Smith');
        expect(contacts[0].address.city).toBe('Springfield');
      });

      const req = httpMock.expectOne(`${environment.apiBaseUrl}/contacts`);
      expect(req.request.method).toBe('GET');
      req.flush(mockContacts);
    });

    it('should handle camelCase and snake_case field names from the API', () => {
      const snakeCaseContact = {
        id: '2',
        first_name: 'John',
        last_name: 'Doe',
        phone: '+1 555 999 0000',
        company: 'Beta Inc',
        status: 'lead',
        created_at: '2024-02-01T00:00:00.000Z',
        address: { street: '1 Beta Rd', city: 'Austin', state: 'TX', zip_code: '78701', country: 'USA' }
      };

      service.getContacts().subscribe(contacts => {
        expect(contacts[0].firstName).toBe('John');
        expect(contacts[0].lastName).toBe('Doe');
      });

      const req = httpMock.expectOne(`${environment.apiBaseUrl}/contacts`);
      req.flush([snakeCaseContact]);
    });
  });

  describe('getEmailAddresses()', () => {
    it('should fetch email addresses for a given contact ID', () => {
      service.getEmailAddresses('1').subscribe(emails => {
        expect(emails.length).toBe(1);
        expect(emails[0].email).toBe('jane.smith@acme.com');
        expect(emails[0].isPrimary).toBeTrue();
        expect(emails[0].label).toBe('work');
      });

      const req = httpMock.expectOne(`${environment.apiBaseUrl}/contacts/1/email_addresses`);
      expect(req.request.method).toBe('GET');
      req.flush(mockEmails);
    });

    it('should return an empty array when the email endpoint returns an error', () => {
      service.getEmailAddresses('999').subscribe(emails => {
        expect(emails).toEqual([]);
      });

      const req = httpMock.expectOne(`${environment.apiBaseUrl}/contacts/999/email_addresses`);
      req.flush('Not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('getContactDetail()', () => {
    it('should combine contact data with email addresses', () => {
      service.getContactDetail('1').subscribe(detail => {
        expect(detail.id).toBe('1');
        expect(detail.emailAddresses.length).toBe(1);
        expect(detail.emailAddresses[0].email).toBe('jane.smith@acme.com');
      });

      const contactsReq = httpMock.expectOne(`${environment.apiBaseUrl}/contacts`);
      contactsReq.flush(mockContacts);

      const emailsReq = httpMock.expectOne(`${environment.apiBaseUrl}/contacts/1/email_addresses`);
      emailsReq.flush(mockEmails);
    });

    it('should throw when the contact ID is not found in the list', () => {
      service.getContactDetail('nonexistent').subscribe({
        next: () => fail('Expected an error'),
        error: err => {
          expect(err.message).toContain('nonexistent');
        }
      });

      const contactsReq = httpMock.expectOne(`${environment.apiBaseUrl}/contacts`);
      contactsReq.flush(mockContacts);

      const emailsReq = httpMock.expectOne(`${environment.apiBaseUrl}/contacts/nonexistent/email_addresses`);
      emailsReq.flush([]);
    });
  });
});
