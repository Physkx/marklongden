import { expect, test, type Page } from '@playwright/test';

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

test('the essay page renders', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/blog/programmers-of-the-universe');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await expect(page.locator('figure.fig-linked .fig-plate')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Play Game of Life' })).toHaveAttribute(
		'href',
		'/game-of-life'
	);
	await expect(page.locator('.backdrop.shown canvas')).toBeVisible();
});

test('the essay page hides its backdrop on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/blog/programmers-of-the-universe');
	await expect(page.locator('figure.fig-linked .fig-plate')).toBeVisible();
	await expect(page.locator('.backdrop.shown')).toHaveCount(0);
});

async function expectGardenPainted(page: Page) {
	const errors = collectErrors(page);

	await page.goto('/game-of-life');
	await expect(page.getByRole('heading', { level: 1, name: 'Game of Life' })).toBeVisible();
	await expect(page.locator('.bed canvas')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();

	const paintedRatio = () =>
		page.locator('.bed canvas').evaluate((canvas: HTMLCanvasElement) => {
			const ctx = canvas.getContext('2d');
			if (!ctx) return 0;
			const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
			const paperR = data[0];
			const paperG = data[1];
			const paperB = data[2];
			let different = 0;
			const total = width * height;
			for (let i = 0; i < data.length; i += 4) {
				if (data[i] !== paperR || data[i + 1] !== paperG || data[i + 2] !== paperB) different++;
			}
			return different / total;
		});
	await expect.poll(paintedRatio).toBeGreaterThanOrEqual(0.01);
	expect(errors).toEqual([]);
}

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

test('the garden strip stays while the drawer is open and idles after Escape', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/game-of-life');
	const strip = page.locator('.strip');
	const drawer = page.locator('#seed-drawer');
	const seed = page.getByRole('button', { name: 'Seed', exact: true });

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
