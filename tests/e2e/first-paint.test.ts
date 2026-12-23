import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';

type Box = { x: number; y: number; width: number; height: number };

async function sample(page: Page, share: Box) {
	const { width, height } = page.viewportSize()!;
	const clip = {
		x: width * share.x,
		y: height * share.y,
		width: width * share.width,
		height: height * share.height
	};
	const { channels } = await sharp(await page.screenshot({ clip })).removeAlpha().stats();
	return {
		darkest: Math.min(...channels.map(({ min }) => min)),
		contrast: Math.max(...channels.map(({ min, max }) => max - min))
	};
}

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('ml-theme', 'light'));
});

for (const path of ['/blog/programmers-of-the-universe', '/benchmarks/agent-browsers']) {
	test(`${path} is light before its scripts arrive`, async ({ page }) => {
		await page.route('**/*.js', () => {});
		await page.goto(path, { waitUntil: 'commit' });
		await expect(page.locator('h1')).toBeVisible();
		const margin = await sample(page, { x: 0, y: 0, width: 0.02, height: 0.5 });
		expect(margin.darkest).toBeGreaterThan(200);
	});
}

test('the light home hero stays bare until its dithered galaxy is ready', async ({ page }) => {
	const renderer = Promise.withResolvers<void>();
	const held = Promise.withResolvers<void>();
	await page.route('**/*.js', async (route) => {
		const response = await route.fetch();
		if ((await response.text()).includes('vec4 tear')) {
			held.resolve();
			await renderer.promise;
		}
		await route.fulfill({ response });
	});
	const photo = page.waitForResponse('**/galaxy-ngc1300.webp');

	await page.goto('/?webgl');
	await held.promise;
	await (await photo).finished();
	const sky = { x: 0.8, y: 0.1, width: 0.18, height: 0.3 };
	expect((await sample(page, sky)).contrast).toBeLessThan(10);

	renderer.resolve();
	await expect(page.locator('.dither canvas')).toHaveCSS('opacity', '1', { timeout: 15_000 });
	expect((await sample(page, sky)).contrast).toBeGreaterThan(20);
});
