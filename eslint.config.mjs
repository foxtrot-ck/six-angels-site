import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  // the gateway logs counts and timings (never content) with console.info
  { files: ['gateway/**'], rules: { 'no-console': ['error', { allow: ['warn', 'error', 'info'] }] } },
  { files: ['scripts/**', 'qa/**', 'gateway/scripts/**', 'gateway/tests/**'], rules: { 'no-console': 'off' } },
  // the schema's reference tools (gateway/schema/v2.*/validate.mjs, profile-tools.mjs) are kept as the schema owner wrote them
  { files: ['gateway/schema/**/*.mjs'], rules: { 'no-console': 'off', '@typescript-eslint/no-unused-expressions': 'off' } },
  // components/liquid-glass is copied from the owner's library (wightvanco/components/liquid-glass, "copy verbatim"):
  // its engine reads refs during render on purpose (the glass reads the latest props without rebuilding)
  { files: ['components/liquid-glass/**'], rules: { 'react-hooks/refs': 'off', 'prefer-const': 'off' } },
  // public/club-map-worker is MapLibre's own worker, copied byte for byte (tests/club-map.test.ts)
  globalIgnores(['.next/**', 'next-env.d.ts', 'drizzle/**', 'qa/shots/**', 'docs/worker-app/**', '.claude/**', 'public/club-map-worker/**']),
]);
