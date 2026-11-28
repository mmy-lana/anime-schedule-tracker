import { mergeConfig } from 'vite';
import { defineConfig } from 'vitest/config';
import viteConfig from './vite.config';

// Reuses the SvelteKit plugin (alias/env resolution) while keeping the
// Playwright e2e specs out of the unit run.
export default mergeConfig(
	viteConfig,
	defineConfig({
		test: {
			include: ['tests/**/*.test.ts'],
			exclude: ['tests/e2e/**', 'node_modules/**']
		}
	})
);
