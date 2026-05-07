/**
 * Production environment configuration.
 *
 * In a real deployment, apiBaseUrl would point to the actual backend API.
 * Environment-specific values should be injected at build time via CI/CD
 * pipeline environment variables, not hardcoded here.
 */
export const environment = {
  production: true,
  apiBaseUrl: 'https://YOUR_MOCKAPI_PROJECT_ID.mockapi.io/api/v1'
};
