import { expect, test } from '@playwright/test';

function strayFromPhoto(portrait: HTMLElement | SVGElement): number {
	const photo = portrait.querySelector('img')!;
	const canvas = portrait.querySelector('canvas')!;
	if (!canvas.width) return 255;
	const shrink = (image: CanvasImageSource, filter: string) => {
		const ctx = new OffscreenCanvas(16, 16).getContext('2d')!;
		ctx.imageSmoothingQuality = 'high';
		ctx.filter = filter;
		ctx.drawImage(image, 0, 0, 16, 16);
		return ctx.getImageData(0, 0, 16, 16).data;
	};
	const wanted = shrink(photo, getComputedStyle(photo).filter);
	const shown = shrink(canvas, 'none');
	return wanted.reduce((total, value, i) => total + Math.abs(value - shown[i]), 0) / wanted.length;
}

test('the portrait returns after the browser drops its canvases', async ({ page }) => {
	await page.addInitScript(() => {
		const drawn = new Set<HTMLCanvasElement>();
		const getContext = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
			if (args[0] === '2d') drawn.add(this);
			return Reflect.apply(getContext, this, args);
		} as typeof getContext;
		addEventListener('drop-canvases', () => {
			const dropped = [...drawn];
			for (const canvas of dropped) {
				canvas.width = canvas.width;
				canvas.dispatchEvent(new Event('contextlost'));
			}
			for (const canvas of dropped) canvas.dispatchEvent(new Event('contextrestored'));
		});
	});
	await page.goto('/?webgl');
	const portrait = page.locator('.glitch-portrait');
	const stray = () => portrait.evaluate(strayFromPhoto);
	await expect(portrait.locator('canvas')).toHaveClass(/ready/);
	await expect.poll(stray).toBeLessThan(5);

	await page.evaluate(() => dispatchEvent(new Event('drop-canvases')));
	await expect(portrait.locator('canvas')).toHaveClass(/ready/);
	await expect.poll(stray).toBeLessThan(5);
});
