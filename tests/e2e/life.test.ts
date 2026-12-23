import { expect, test } from '@playwright/test';
import sharp from 'sharp';

test('the bed stays bare until the GPU version is ready', async ({ page }) => {
	const renderer = Promise.withResolvers<void>();
	const held = Promise.withResolvers<void>();
	await page.route('**/*.js', async (route) => {
		const response = await route.fetch();
		if ((await response.text()).includes('uCells')) {
			held.resolve();
			await renderer.promise;
		}
		await route.fulfill({ response });
	});

	await page.goto('/game-of-life?webgl');
	await held.promise;
	await expect(page.locator('.counters dd').first()).toHaveText(/^([3-9]|\d\d+)$/);
	const { width, height } = page.viewportSize()!;
	const clip = { x: width * 0.3, y: height * 0.3, width: width * 0.4, height: height * 0.4 };
	const { channels } = await sharp(await page.screenshot({ clip })).removeAlpha().stats();
	expect(channels.map(({ min, max }) => max - min)).toEqual([0, 0, 0]);

	renderer.resolve();
	await expect(page.locator('.flow')).toHaveCSS('opacity', '1', { timeout: 15_000 });
});
