// @ts-check

/** @type {import("@stryker-mutator/api/core").PartialStrykerOptions} */
const config = {
  ignorePatterns: [
    '/.agents',
    '/.claude',
    '/internal',
    '/reports',
    '/runtime',
    '/skills',
    '/src/asset/dist',
    '/tests/browser',
    '/vendor',
  ],
  mutate: [
    'src/asset/cropper/filepond-cropper.js',
    'src/asset/pdf/filepond-pdf-preview.js',
    'src/asset/widget/filepond-widget.js',
  ],
  testRunner: 'vitest',
  vitest: {
    configFile: 'vitest.config.mjs',
  },
  concurrency: 4,
  reporters: ['clear-text', 'progress', 'html'],
  thresholds: {
    high: 100,
    low: 100,
    break: 100,
  },
};

export default config;
