import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';

function collectErrors(page: Page): string[] {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	page.on('console', (message) => {
		if (message.type() === 'error' && !message.text().includes('WebGL')) {
			errors.push(message.text());
		}
	});
	return errors;
}

test('home renders its hero with no console errors', async ({ page }) => {
	const errors = collectErrors(page);

	await page.goto('/');
	await expect(page.locator('.hero-title')).toBeVisible();
	await expect(page.locator('.portrait-band img')).toHaveAttribute('src', '/mark-longden-hero.webp');
	expect(errors).toEqual([]);
});

test('home reveals its hero when the portrait arrives and never hides it on a return visit', async ({ page }) => {
	const hidden = () =>
		page
			.locator('.portrait-band, .hero-content > *')
			.evaluateAll((parts) => parts.filter((part) => getComputedStyle(part).opacity !== '1').length);

	await page.addInitScript(() => {
		const stoppedClock = new CSSStyleSheet();
		stoppedClock.replaceSync('.intro * { animation-play-state: paused !important; }');
		document.adoptedStyleSheets = [stoppedClock];
		document.addEventListener('animationstart', ({ target }) => {
			if (!(target instanceof Element) || !target.matches('.portrait-band')) return;
			const portrait = target.querySelector('img');
			document.documentElement.dataset.revealed = portrait?.complete ? 'portrait' : 'empty panel';
		});
	});
	await page.route('**/mark-longden-hero.webp', async (route) => {
		await page.waitForTimeout(1000);
		await route.continue();
	});

	await page.goto('/', { waitUntil: 'commit' });
	await expect.poll(hidden).toBe(5);
	await expect(page.locator('html')).toHaveAttribute('data-revealed', 'portrait', { timeout: 15_000 });
	await page.evaluate(() => {
		document.adoptedStyleSheets = [];
	});
	await expect.poll(hidden, { timeout: 15_000 }).toBe(0);

	await page.locator('#blog a').first().click();
	await page.waitForURL('**/blog/**');
	await page.goBack();
	await page.locator('.hero-title').waitFor();
	expect(await hidden()).toBe(0);
});

test('home never scrolls sideways', async ({ page }) => {
	await page.goto('/');
	for (const width of [390, 701, 1023, 1024, 1039, 1280]) {
		await page.setViewportSize({ width, height: 800 });
		const overflow = () =>
			page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
		await expect.poll(overflow, `${width}px wide`).toBe(0);
	}
});

test('fonts are self-hosted, with no third-party font requests', async ({ page }) => {
	const external: string[] = [];
	page.on('request', (request) => {
		const url = request.url();
		if (url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com')) {
			external.push(url);
		}
	});

	await page.goto('/');
	const loaded = await page.evaluate(async () => {
		await document.fonts.ready;
		return [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family);
	});

	expect(external).toEqual([]);
	expect(loaded).toContain('Cormorant Garamond');
	expect(loaded).toContain('EB Garamond');
	expect(loaded).toContain('JetBrains Mono');
});

async function expectLinkedFigures(page: Page) {
	for (const route of ['/game-of-life', '/aeon', '/contraction']) {
		const figure = page.locator(`figure.fig-linked:has(a[href="${route}"])`);
		await expect(figure.locator('.fig-plate')).toBeVisible();
	}
}

test('the essay page renders', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/blog/programmers-of-the-universe');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await expectLinkedFigures(page);
	await expect(page.getByRole('link', { name: 'Play Game of Life' })).toHaveAttribute(
		'href',
		'/game-of-life'
	);
	await expect(page.locator('.backdrop.shown canvas')).toBeVisible();
});

test('First Light waits for Play and honours mute through playback and replay', async ({ page }) => {
	await page.goto('/blog/programmers-of-the-universe');
	const play = page.getByRole('button', { name: 'Play First Light' });
	const video = page
		.locator('figure')
		.filter({ has: page.getByRole('button', { name: /First Light/ }) })
		.locator('video');
	await play.scrollIntoViewIfNeeded();
	await expect(video).toHaveJSProperty('paused', true);
	await expect(video).toHaveJSProperty('muted', false);
	await page.getByRole('button', { name: 'Mute First Light', exact: true }).click();
	const startMuted = async () => {
		await play.click();
		await expect
			.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0.25))
			.toBe(true);
		await expect(video).toHaveJSProperty('muted', true);
	};
	await startMuted();
	await video.evaluate((v: HTMLVideoElement) => (v.currentTime = v.duration - 0.25));
	await expect(video).toHaveJSProperty('ended', true);
	await startMuted();
	await page.getByRole('button', { name: 'Unmute First Light' }).click();
	await expect(video).toHaveJSProperty('muted', false);
});

test('essay plates stay still on hover in both themes', async ({ page }) => {
	await page.goto('/blog/programmers-of-the-universe');
	const plate = page.locator('button.fig-plate').first();
	const canvas = plate.locator('canvas');
	const root = page.locator('html');

	await expect(root).toHaveAttribute('data-theme', 'light');
	await plate.hover();
	await page.waitForTimeout(1000);
	await expect(canvas).toHaveCount(0);

	await page.mouse.move(0, 0);
	await page.getByRole('button', { name: 'Toggle colour theme' }).click();
	await expect(root).toHaveAttribute('data-theme', 'dark');
	await plate.hover();
	await page.waitForTimeout(1000);
	await expect(canvas).toHaveCount(0);
});

test('the theme toggle recolours the page and the dock together', async ({ page }) => {
	await page.goto('/blog/programmers-of-the-universe');
	const toggle = page.getByRole('button', { name: 'Toggle colour theme' });
	let fades: string[] = [];
	await expect
		.poll(async () => {
			const swap = await toggle.evaluate((button: HTMLButtonElement) => {
				button.click();
				const running = document.getAnimations().filter((animation) => animation instanceof CSSTransition);
				return {
					theme: document.documentElement.dataset.theme,
					fades: running.map(({ transitionProperty }) => transitionProperty)
				};
			});
			fades = swap.fades;
			return swap.theme;
		})
		.toBe('dark');
	expect(fades).toEqual([]);
});

test('reaching for the theme toggle fetches the other theme of the plates in view', async ({ page }) => {
	await page.goto('/blog/programmers-of-the-universe');
	const dark = page.waitForRequest('**/plates/*-dark.png');
	await page.getByRole('button', { name: 'Toggle colour theme' }).hover();
	await dark;
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('the essay page hides its backdrop on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/blog/programmers-of-the-universe');
	await expectLinkedFigures(page);
	await expect(page.locator('.backdrop.shown')).toHaveCount(0);
});

test('the flow backdrop hides when its graphics context is lost and returns when restored', async ({
	page
}) => {
	await page.addInitScript(() => localStorage.setItem('ml-theme', 'dark'));
	await page.goto('/benchmarks/agent-browsers?webgl');
	const backdrop = page.locator('.flow-canvas');
	const canvas = backdrop.locator('canvas');
	await expect(backdrop).toHaveCSS('opacity', '1');

	const extension = await canvas.evaluateHandle((el: HTMLCanvasElement) =>
		el.getContext('webgl2')!.getExtension('WEBGL_lose_context')!
	);
	const lostOpacity = await backdrop.evaluate(
		(host, context) =>
			new Promise<string>((resolve) => {
				host.addEventListener(
					'webglcontextlost',
					() => requestAnimationFrame(() => resolve(getComputedStyle(host).opacity)),
					{ capture: true, once: true }
				);
				context.loseContext();
			}),
		extension
	);
	expect(lostOpacity).toBe('0');
	await page.setViewportSize({ width: 1000, height: 900 });
	await expect(backdrop).toHaveCSS('opacity', '0');

	await extension.evaluate((context) => context.restoreContext());
	await expect(backdrop).toHaveCSS('opacity', '1');
	const paints = () =>
		canvas.evaluate((el: HTMLCanvasElement) => {
			const gl = el.getContext('webgl2')!;
			const pixels = new Uint8Array(el.width * el.height * 4);
			gl.readPixels(0, 0, el.width, el.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
			return pixels.some((value, i) => i % 4 !== 3 && value > 0);
		});
	await expect.poll(paints).toBe(true);
});

async function expectCells(page: Page) {
	const { width, height } = page.viewportSize()!;
	const middle = { x: width * 0.3, y: height * 0.3, width: width * 0.4, height: height * 0.4 };
	await expect(async () => {
		const shot = sharp(await page.screenshot({ clip: middle }));
		const pixels = await shot.removeAlpha().raw().toBuffer();
		let cells = 0;
		for (let i = 0; i < pixels.length; i += 3) {
			if ([0, 1, 2].some((channel) => Math.abs(pixels[i + channel] - pixels[channel]) > 24)) cells++;
		}
		expect(cells / (pixels.length / 3)).toBeGreaterThanOrEqual(0.01);
	}).toPass({ timeout: 10_000 });
}

async function expectGardenPainted(page: Page) {
	const errors = collectErrors(page);

	await page.goto('/game-of-life');
	await expect(page.getByRole('heading', { level: 1, name: 'Game of Life' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
	await expectCells(page);
	expect(errors).toEqual([]);
}

test('the observatory runs a lens for every experiment and opens the oldest machine', async ({ page }) => {
	const errors = collectErrors(page);

	await page.goto('/observatory');
	await expect(page.getByRole('heading', { level: 1, name: 'Experiments' })).toBeVisible();
	const works = await page.locator('.work').count();
	await expect(page.locator('.work .lens canvas')).toHaveCount(works, { timeout: 15_000 });

	await page.getByRole('link', { name: 'The Oldest Machine' }).click();
	await expect(page).toHaveURL(/\/oldest-machine$/);
	await expect(page.getByRole('heading', { level: 1, name: 'The Oldest Machine' })).toBeAttached();
	expect(errors).toEqual([]);
});

test('the oldest machine paints, comes to a held pointer and follows the theme', async ({ page }) => {
	const errors = collectErrors(page);

	await page.goto('/oldest-machine');
	await expect(page.getByRole('heading', { level: 1, name: 'The Oldest Machine' })).toBeAttached();
	await expectCells(page);

	const canvas = page.locator('.field canvas');
	const read = () =>
		canvas.evaluate((el: HTMLCanvasElement) => {
			const middle = { x: Math.round(el.width / 2) - 4, y: Math.round(el.height * 0.45) - 4 };
			const ctx = el.getContext('2d')!;
			const ground = ctx.getImageData(0, 0, 1, 1).data[0];
			const { data } = ctx.getImageData(middle.x, middle.y, 8, 8);
			return { ground, wet: data.filter((value, i) => i % 4 === 0 && value !== ground).length };
		});
	await expect.poll(async () => (await read()).wet, { timeout: 15_000 }).toBeLessThan(4);

	const box = (await canvas.boundingBox())!;
	await page.mouse.move(box.width / 2, box.height * 0.45);
	await page.mouse.down();
	await expect.poll(async () => (await read()).wet, { timeout: 10_000 }).toBeGreaterThan(40);
	await page.mouse.up();

	expect((await read()).ground).toBeLessThan(40);
	await page.getByRole('button', { name: 'Toggle colour theme' }).click();
	await expect.poll(async () => (await read()).ground).toBeGreaterThan(200);
	expect(errors).toEqual([]);
});

test('the singularity page paints the galaxy and the soup', async ({ page }) => {
	const errors = collectErrors(page);

	await page.goto('/singularity');
	await expect(page.locator('.field')).toBeVisible();
	await expect(page.getByText('Complexity arises from simple rules.')).toBeVisible();

	const layers = page.locator('[data-ascii-layer]');
	const readLayers = async () =>
		layers.evaluateAll((els) => els.map((el) => el.textContent ?? ''));

	await expect
		.poll(async () => {
			const texts = await readLayers();
			const row0Inked = texts.some((text) => (text.split('\n')[0] ?? '').trim() !== '');
			return texts.length === 4 && texts.every((text) => text.trim() !== '') && row0Inked;
		})
		.toBe(true);

	const stack = page.locator('[data-ascii-stack]');
	const meta = await stack.evaluate((el: HTMLElement) => {
		const layer = el.querySelector<HTMLElement>('[data-ascii-layer]')!;
		const rows = (layer.textContent ?? '').split('\n').length;
		const probe = document.createElement('div');
		probe.className = layer.className;
		probe.style.cssText = 'position:absolute;visibility:hidden;top:0;left:0;';
		probe.textContent = 'M'.repeat(100);
		el.parentElement!.append(probe);
		const cellWidth = probe.getBoundingClientRect().width / 100;
		probe.remove();
		return {
			width: el.style.width,
			height: el.style.height,
			cols: Math.round(el.getBoundingClientRect().width / cellWidth),
			rows
		};
	});
	expect(meta.width.length).toBeGreaterThan(0);
	expect(meta.height.length).toBeGreaterThan(0);
	expect(meta.cols).toBeGreaterThan(0);
	expect(meta.rows).toBeGreaterThan(0);

	const { cols, rows } = meta;

	const inkedOf = (texts: string[]) => {
		const lines = texts.map((text) => text.split('\n'));
		return (col: number, row: number) => {
			for (const layer of lines) {
				const line = layer[row];
				if (line === undefined) continue;
				const ch = line[col];
				if (ch !== undefined && ch !== ' ') return true;
			}
			return false;
		};
	};

	const box = await stack.boundingBox();
	expect(box).not.toBeNull();
	const cellW = box!.width / cols;
	const cellH = box!.height / rows;
	const targetCol = Math.round(cols * 0.08);
	const targetRow = Math.round(rows / 2);
	const cx = box!.x + (targetCol + 0.5) * cellW;
	const cy = box!.y + (targetRow + 0.5) * cellH;
	await page.mouse.move(cx - cellW, cy);
	await page.mouse.move(cx, cy, { steps: 4 });

	const windowedInk = async () => {
		const after = inkedOf(await readLayers());
		let windowed = 0;
		for (let dy = -4; dy <= 4; dy++) {
			for (let dx = -4; dx <= 4; dx++) {
				if (after(targetCol + dx, targetRow + dy)) windowed++;
			}
		}
		return windowed;
	};
	await expect.poll(windowedInk).toBeGreaterThanOrEqual(8);

	const centred = await stack.evaluate((el) => {
		const rect = el.getBoundingClientRect();
		return {
			dx: Math.abs(rect.left + rect.width / 2 - window.innerWidth / 2),
			dy: Math.abs(rect.top + rect.height / 2 - window.innerHeight / 2)
		};
	});
	expect(centred.dx).toBeLessThanOrEqual(12);
	expect(centred.dy).toBeLessThanOrEqual(12);
	expect(errors).toEqual([]);
});

test('the Game of Life page paints the bed', async ({ page }) => {
	await expectGardenPainted(page);
});

test('the Game of Life page paints the bed at phone width', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await expectGardenPainted(page);
});

test('the Game of Life page paints with WebGL 2', async ({ page }) => {
	const errors = collectErrors(page);

	await page.goto('/game-of-life?webgl');
	await expect(page.locator('.bed')).toHaveAttribute('data-backend', 'webgl2');
	await expect(page.locator('.flow')).toHaveCSS('opacity', '1');
	await expectCells(page);
	expect(errors).toEqual([]);
});

test('the garden strip stays while the drawer is open and idles after Escape', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/game-of-life');
	const strip = page.locator('.strip');
	const drawer = page.locator('#seed-drawer');
	const seed = page.getByRole('button', { name: 'Seed', exact: true });

	await expect(page.locator('.counters')).toContainText('Zoom');
	await seed.click();
	await expect(drawer).toHaveClass(/open/);
	await expect(page.locator('.seeds button')).toHaveCount(4);
	await expect(page.getByRole('button', { name: 'Gosper Gun', exact: true })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Pulsar', exact: true })).toBeVisible();
	await expect(page.getByRole('button', { name: 'R-Pentomino', exact: true })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Acorn', exact: true })).toBeVisible();
	await page.waitForTimeout(4000);
	await expect(strip).toBeVisible();
	await expect(strip).toHaveCSS('opacity', '1');

	await page.keyboard.press('Escape');
	await expect(seed).toBeFocused();
	await expect(drawer).toHaveAttribute('inert', '');

	await page.locator('.bed').click({ position: { x: 24, y: 240 } });
	await page.mouse.move(80, 500);
	await page.waitForTimeout(4000);
	await expect(strip).toHaveCSS('opacity', '0');
});

test('reset and seed keep the current zoom level', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/game-of-life');
	const zoom = page.locator('.counters div', { hasText: 'Zoom' }).locator('dd');
	await expect(zoom).toHaveText('1.0x');

	await page.mouse.move(720, 450);
	await page.mouse.wheel(0, 600);
	await expect(zoom).not.toHaveText('1.0x');
	const zoomed = await zoom.textContent();

	await page.getByRole('button', { name: 'Reset', exact: true }).click();
	await expect(zoom).toHaveText(zoomed!);

	await page.getByRole('button', { name: 'Seed', exact: true }).click();
	await expect(zoom).toHaveText(zoomed!);
	await page.getByRole('button', { name: 'Gosper Gun', exact: true }).click();
	await expect(zoom).toHaveText(zoomed!);
});
