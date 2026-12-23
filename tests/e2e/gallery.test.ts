import { expect, test, type CDPSession, type Page } from '@playwright/test';

declare global {
	interface Window {
		__flights: number;
		__flight: Animation | undefined;
		__landing: Promise<{ offCentre: number; opacity: string }>;
	}
}

const dialog = (page: Page) => page.locator('dialog.gallery');

async function open(page: Page) {
	await page.getByRole('button', { name: /open plate/i }).first().click();
	await expect(page.locator('dialog.gallery.is-open')).toBeVisible();
}

async function expectClosed(page: Page) {
	await expect(dialog(page)).toHaveCount(0);
}

async function glideEnds(page: Page) {
	await expect
		.poll(
			() =>
				page.evaluate(() => {
					const track = document.querySelector('.track');
					const current = document.querySelector('.slide.is-current');
					if (!track || !current) return Number.MAX_SAFE_INTEGER;
					const t = track.getBoundingClientRect();
					const c = current.getBoundingClientRect();
					return Math.abs(c.left + c.width / 2 - (t.left + t.width / 2));
				}),
			{ timeout: 5000 }
		)
		.toBeLessThan(2);
}

async function openWithDissolve(page: Page) {
	const woven = page.evaluate(
		() =>
			new Promise<void>((resolve) => {
				const observer = new MutationObserver(() => {
					const canvas = document.querySelector<HTMLCanvasElement>('dialog.gallery canvas.field');
					if (!canvas) return;
					if (canvas.width !== Math.max(1, Math.ceil(canvas.clientWidth / 3))) return;
					if (canvas.height !== Math.max(1, Math.ceil(canvas.clientHeight / 3))) return;
					observer.disconnect();
					resolve();
				});
				observer.observe(document, { subtree: true, attributeFilter: ['width', 'height'] });
			})
	);
	await open(page);
	await woven;
}

async function recordFlights(page: Page) {
	await page.evaluate(() => {
		window.__flights = 0;
		const animate = Element.prototype.animate;
		Element.prototype.animate = function (...args) {
			if (this.classList.contains('mount')) window.__flights++;
			return animate.apply(this, args);
		};
	});
}

async function holdFlights(page: Page) {
	await page.evaluate(() => {
		const animate = Element.prototype.animate;
		Element.prototype.animate = function (...args) {
			const animation = animate.apply(this, args);
			if (this.classList.contains('mount')) {
				animation.pause();
				window.__flight = animation;
			}
			return animation;
		};
	});
}

async function cutFrames(page: Page) {
	await page.waitForFunction(() => window.__flight !== undefined);
	return page.evaluate(() => {
		const flight = window.__flight;
		const art = document.querySelector('.slide.is-current .art');
		if (!flight || !art) throw new Error('No plate is in flight');

		const duration = Number(flight.effect?.getComputedTiming().duration);
		const cut: string[] = [];
		for (let step = 0; step <= 20; step++) {
			flight.currentTime = (duration * step) / 20;
			const { left, right, top, bottom } = art.getBoundingClientRect();
			const x = (Math.max(left, 0) + Math.min(right, innerWidth)) / 2;
			const edges = { top: Math.max(top, 0) + 2, bottom: Math.min(bottom, innerHeight) - 2 };
			for (const [edge, y] of Object.entries(edges)) {
				if (document.elementFromPoint(x, y) !== art) cut.push(`${edge} at ${step * 5}%`);
			}
		}

		window.__flight = undefined;
		flight.finish();
		return cut;
	});
}

async function swipeLeft(page: Page, session: CDPSession) {
	const box = await page.locator('.slide.is-current').boundingBox();
	const screen = page.viewportSize();
	if (!box || !screen) throw new Error('The current plate has no visible bounds');

	const y = box.y + box.height * 0.45;
	const from = screen.width * 0.82;
	const to = screen.width * 0.18;

	await session.send('Input.dispatchTouchEvent', {
		type: 'touchStart',
		touchPoints: [{ x: from, y }]
	});

	for (let step = 1; step <= 12; step++) {
		await session.send('Input.dispatchTouchEvent', {
			type: 'touchMove',
			touchPoints: [{ x: from + ((to - from) * step) / 12, y }]
		});
		await page.waitForTimeout(16);
	}

	await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

test.beforeEach(async ({ page }) => {
	await page.goto('/');
});

test('reaching for a plate fetches its artwork before the gallery opens', async ({ page }) => {
	const artwork = page.waitForRequest('**/plates/source/*.webp');
	await page.getByRole('button', { name: /open plate/i }).first().hover();
	await artwork;
	await expect(dialog(page)).toHaveCount(0);
});

test('the gallery weave runs after history closes every visit', async ({ page }) => {
	for (let visit = 1; visit <= 3; visit++) {
		await openWithDissolve(page);
		await page.evaluate(() => history.back());
		await expectClosed(page);
	}
});

test.describe('mobile touch', () => {
	test.use({ viewport: { width: 412, height: 839 }, hasTouch: true });

	test('swiping repeatedly never flies a settled plate in again', async ({ page, browserName }) => {
		test.skip(browserName !== 'chromium', 'CDP touch injection requires Chromium');

		await open(page);
		await glideEnds(page);
		await recordFlights(page);

		const session = await page.context().newCDPSession(page);
		await session.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });

		for (let swipe = 1; swipe <= 3; swipe++) {
			const counter = page.locator('.counter');
			const startedOn = await counter.textContent();

			await swipeLeft(page, session);
			await expect(counter).not.toHaveText(startedOn ?? '');
			await glideEnds(page);
			await expect(dialog(page)).toBeVisible();
		}

		await session.detach();
		expect(await page.evaluate(() => window.__flights)).toBe(0);
	});
});

test('back and next step through the plates without flying the artwork in again', async ({
	page
}) => {
	await open(page);
	await glideEnds(page);
	await recordFlights(page);

	const counter = page.locator('.counter');
	const startedOn = await counter.textContent();

	const next = page.getByRole('button', { name: 'Next', exact: true });
	const back = page.getByRole('button', { name: 'Back', exact: true });
	const stepOut = (await next.isEnabled()) ? next : back;
	const stepHome = stepOut === next ? back : next;

	await stepOut.click();
	await expect(counter).not.toHaveText(startedOn ?? '');
	await glideEnds(page);

	await stepHome.click();
	await expect(counter).toHaveText(startedOn ?? '');
	await glideEnds(page);

	expect(await page.evaluate(() => window.__flights)).toBe(0);

	await page.getByRole('button', { name: 'Close', exact: true }).click();
	await expectClosed(page);
});

test('the close button closes the gallery on repeated visits', async ({ page }) => {
	for (let visit = 1; visit <= 3; visit++) {
		await open(page);
		await page.getByRole('button', { name: 'Close', exact: true }).click();
		await expectClosed(page);
	}
});

test('the corner glyph and Escape also close a reopened gallery', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'Close the gallery' }).click();
	await expectClosed(page);

	await open(page);
	await page.keyboard.press('Escape');
	await expectClosed(page);
});

test('clicking the mat closes, clicking the artwork does not', async ({ page }) => {
	await open(page);
	await page.locator('.slide.is-current .art').click();
	await expect(dialog(page)).toBeVisible();

	await dialog(page).click({ position: { x: 30, y: 30 } });
	await expectClosed(page);
});

test('a plate at the bottom of the screen flies in and home whole', async ({ page }) => {
	const plate = page.getByRole('button', { name: /open plate/i }).first();
	await plate.evaluate((element) => {
		element.scrollIntoView({ block: 'end', behavior: 'instant' });
	});
	await holdFlights(page);

	await plate.click();
	expect(await cutFrames(page)).toEqual([]);
	await expect(page.locator('dialog.gallery.is-open')).toBeVisible();

	await page.keyboard.press('Escape');
	expect(await cutFrames(page)).toEqual([]);
	await expectClosed(page);
});

test('an arrow key centres the next plate at full strength on the next frame', async ({ page }) => {
	await open(page);
	await glideEnds(page);

	await page.evaluate(() => {
		const next = document.querySelector('.slide.is-current + .slide');
		if (!next) throw new Error('There is no next plate');
		window.__landing = new Promise((resolve) => {
			const measure = () => {
				const { left, width } = next.getBoundingClientRect();
				resolve({
					offCentre: Math.abs(left + width / 2 - document.documentElement.clientWidth / 2),
					opacity: getComputedStyle(next).opacity
				});
			};
			document.addEventListener('keydown', () => requestAnimationFrame(measure), { once: true });
		});
	});
	await page.keyboard.press('ArrowRight');

	const { offCentre, opacity } = await page.evaluate(() => window.__landing);
	expect(offCentre).toBeLessThan(2);
	expect(opacity).toBe('1');
});

test('every quick arrow press counts, and the address ends on the plate shown', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));

	await open(page);
	await glideEnds(page);
	await recordFlights(page);

	const current = page.locator('.slide.is-current');
	const startedOn = Number(await current.getAttribute('data-index'));
	const address = page.url();

	await page.evaluate(() => {
		const track = document.querySelector('.track');
		for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowRight']) {
			track?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
		}
	});
	await expect(current).toHaveAttribute('data-index', String(startedOn + 3));
	await expect(page).not.toHaveURL(address);
	await glideEnds(page);
	expect(await page.evaluate(() => window.__flights)).toBe(0);

	await page.reload();
	await expect(current).toHaveAttribute('data-index', String(startedOn + 3));
	expect(errors).toEqual([]);
});
