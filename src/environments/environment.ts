/**
 * Development environment configuration.
 *
 * The apiBaseUrl uses a relative path (/api/v1) so all requests go through
 * Angular's dev server proxy (proxy.conf.json), which forwards them to the
 * local json-server on port 3000. This avoids CORS issues entirely.
 *
 * For production or a real mockapi.io backend, replace with the full URL:
 *   https://YOUR_PROJECT_ID.mockapi.io/api/v1
 */
export const environment = {
  production: false,
  apiBaseUrl: '/api/v1'
};
