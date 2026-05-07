# Contact Management System

A frontend contact management dashboard built with **Angular 18** for a customer service representative to browse contacts and view their details and email addresses.

> Built as part of a frontend coding exercise. See [Design Decisions](#design-decisions) and [Known Simplifications](#known-simplifications) for notes on implementation choices.

---

## Live Demo

> 🎥 [Loom walkthrough](#) ← *(add your Loom link here)*

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Angular 18 | Framework (standalone components, no NgModules) |
| TypeScript | Language |
| SCSS | Styling (no CSS framework — all custom) |
| RxJS | Reactive data streams |
| json-server | Local mock REST API |
| Jasmine + Karma | Unit testing |

---

## Project Structure

```
src/app/
├── core/
│   ├── models/           # TypeScript interfaces: Contact, EmailAddress, SocialLinks
│   ├── services/         # ContactService — all API calls + field mapping
│   └── interceptors/     # Global HTTP error interceptor
├── features/
│   └── contacts/
│       ├── contact-list/     # Left panel — scrollable list of all contacts + search
│       ├── contact-details/  # Right panel — full detail of selected contact
│       └── contacts.component  # Page orchestrator (master-detail layout)
├── layout/
│   ├── shell/            # App chrome wrapping sidebar + topbar + router outlet
│   ├── sidebar/          # Left navigation
│   └── topbar/           # Top header bar
└── shared/
    ├── components/
    │   ├── loading-spinner/  # Reusable loading indicator
    │   └── status-badge/     # Coloured pill: active / inactive / lead
    └── pipes/
        └── initials.pipe     # "Jane Smith" → "JS" for avatar fallback
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/contact-management-system.git
cd contact-management-system
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the mock API server

The app ships with a local mock API powered by [json-server](https://github.com/typicode/json-server) with 10 pre-seeded contacts.

Open a terminal and run:

```bash
npm run mock
```

This starts the mock API at `http://localhost:3000/api/v1` with these endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/contacts` | All contacts |
| GET | `/api/v1/contacts/:id` | Single contact |
| GET | `/api/v1/contacts/:id/email_addresses` | Emails for a contact |

### 4. Start the Angular app

Open a **second terminal** and run:

```bash
npm start
```

Open [http://localhost:4200](http://localhost:4200)

> ⚠️ Both terminals must stay running simultaneously.

---

## Running Tests

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

Unit tests cover:
- `ContactService` — API calls, field mapping, error handling, camelCase/snake_case support
- `ContactListComponent` — loading, search filtering, contact selection, error state
- `ContactDetailsComponent` — detail loading, input changes, address formatting, error state
- `InitialsPipe` — name → initials transformation

---

## Features

- **Contact list** — scrollable list with avatar, name, company, status dot
- **Search** — debounced client-side filter by name, company, or phone
- **Contact detail** — phone, address, all email addresses (with Primary badge), social links, added date
- **Social links** — LinkedIn, Twitter, Facebook, Instagram, GitHub icons
- **Loading & error states** — spinner on load, retry button on error, empty state
- **Responsive** — master-detail on desktop, stacked on mobile (≤640px), narrower list on tablet (≤1024px)
- **Accessibility** — ARIA labels, keyboard navigation, focus styles, `role` attributes

---

## Optional: Use a real mockapi.io backend

Update `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  apiBaseUrl: 'https://YOUR_PROJECT_ID.mockapi.io/api/v1'
};
```

---

## Design Decisions

- **Master-detail layout** — contact list on the left, detail panel on the right. Stacks vertically on mobile.
- **Lazy email loading** — email addresses are fetched only when a contact is selected, avoiding N+1 requests on page load.
- **Field mapping in service** — `mapContact()` decouples the UI from the raw API shape. If the API changes field names, only the mapper needs updating.
- **No UI component libraries** — all components are hand-built per the assignment requirements (no Material, PrimeNG, ng-bootstrap).
- **Standalone components** — uses Angular 18's standalone API throughout (no NgModules).
- **Single service** — `ContactService` handles both `/contacts` and `/contacts/{id}/email_addresses` because they are tightly related. In a larger app these would be split.

## Assumptions

- The `/contacts/{id}/email_addresses` endpoint returns an array of email objects for that contact.
- There is no dedicated `GET /contacts/{id}` endpoint — the detail view reuses data already fetched by the list.
- The `address` field on a contact is a nested object (not flat fields).
- `status` is one of: `active`, `inactive`, `lead`.
- Search is client-side because the mock API does not support query parameters. In a real app this would be server-side with debounced HTTP requests.

## Known Simplifications

| Area | Simplification | Full Implementation |
|---|---|---|
| Auth | No login / route guards | `AuthGuard` with JWT, redirect to `/login` on 401 |
| Error handling | Console log only | Toast notifications, Sentry/Datadog integration |
| Sidebar nav | Contacts only, others are placeholders | Full routing for Dashboard, Reports, Settings |
| Topbar user | Hardcoded "CS Rep" | Injected from `AuthService`, dropdown for logout |
| Search | Client-side filter | Server-side with `limit`/`offset` query params |
