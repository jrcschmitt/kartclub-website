import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    include: ['src/**/*.test.ts', 'worker/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      // A lógica do site: o Worker das páginas legais e os utilitários. Os
      // componentes de página são texto e marcação, conferidos pelo build e pelo `check`.
      include: ['src/server/**/*.ts', 'src/lib/**/*.ts', 'worker/**/*.ts'],
      exclude: ['**/*.test.ts'],
      thresholds: {
        perFile: true,
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});
