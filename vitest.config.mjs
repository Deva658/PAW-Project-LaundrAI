import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: [
        'controllers/**/*.js',
        'middlewares/**/*.js',
        'services/**/*.js',
        'routes/**/*.js'
      ],
      exclude: ['node_modules/**', 'tests/**']
    }
  }
});