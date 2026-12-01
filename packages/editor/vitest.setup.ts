/**
 * Test setup: jest-dom matchers and DOM cleanup between tests.
 *
 * @packageDocumentation
 */
import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
