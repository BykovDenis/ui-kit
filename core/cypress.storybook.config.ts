import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:6006',
    specPattern: 'cypress/storybook/**/*.cy.ts',
  },
});
