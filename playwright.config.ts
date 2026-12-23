import { defineConfig, devices } from '@playwright/test';

const external = process.env.E2E_BASE_URL;

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: 'list',
	use: {
		baseURL: external ?? 'http://localhost:4173',
		trace: 'on-first-retry'
	},
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
		{
			name: 'mobile-firefox',
			testMatch: /(gallery|script-retry)\.test\.ts/,
			use: {
				...devices['Desktop Firefox'],
				viewport: { width: 412, height: 839 },
				hasTouch: true
			}
		},
		{
			name: 'webkit',
			testMatch: /(navigation|script-retry)\.test\.ts/,
			grep: /reading position|missing/,
			use: { ...devices['Desktop Safari'] }
		}
	],
	webServer: external
		? undefined
		: {
				command: 'pnpm build && wrangler dev --port 4173',
				url: 'http://localhost:4173',
				reuseExistingServer: !process.env.CI,
				timeout: 120_000
			}
});
