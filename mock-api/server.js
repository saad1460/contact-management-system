/**
 * Custom json-server setup.
 *
 * json-server v0 with a custom Express middleware to handle the nested
 * /contacts/:id/email_addresses route pattern required by the assignment.
 *
 * Routes served:
 *   GET /api/v1/contacts
 *   GET /api/v1/contacts/:id
 *   GET /api/v1/contacts/:id/email_addresses
 */

const jsonServer = require('json-server');
const path = require('path');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults({ logger: true });

server.use(middlewares);
server.use(jsonServer.bodyParser);

// Rewrite nested route BEFORE the router sees it.
// /api/v1/contacts/1/email_addresses → /api/v1/email_addresses?contactId=1
server.use((req, _res, next) => {
  const match = req.url.match(/^\/api\/v1\/contacts\/([^/]+)\/email_addresses/);
  if (match) {
    req.url = `/api/v1/email_addresses?contactId=${match[1]}`;
  }
  next();
});

// Use json-server rewriter to strip the /api/v1 prefix for the router
server.use(
  jsonServer.rewriter({
    '/api/v1/*': '/$1'
  })
);

server.use(router);

const PORT = 3000;
server.listen(PORT, () => {
  console.log('\n  Mock API server running');
  console.log(`  Base URL : http://localhost:${PORT}/api/v1`);
  console.log('  Endpoints:');
  console.log('    GET /api/v1/contacts');
  console.log('    GET /api/v1/contacts/:id');
  console.log('    GET /api/v1/contacts/:id/email_addresses\n');
});
