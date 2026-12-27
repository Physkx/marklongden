import { expect, test, type Page } from '@playwright/test';

const essay = '/blog/programmers-of-the-universe';

const back = (page: Page) => page.getByRole('link', { name: 'Back', exact: true });
const dock = (page: Page) => page.getByRole('navigation', { name: 'Site' });
const observatory = (page: Page) =>
	page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'The Observatory' });
const indexToggle = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const contents = (page: Page, hash: string) =>
	page.getByRole('navigation', { name: 'Contents' }).locator(`a[href="#${hash}"]`);

const dockMotion = (page: Page) =>
	dock(page).evaluateHandle((node) => {
		const timing = ['offset', 'computedOffset', 'easing', 'composite'];
		const seen = new Set<string>();
		const sample = () => {
			for (const { effect } of node.getAnimations({ subtree: true })) {
				if (!(effect instanceof KeyframeEffect)) continue;
				for (const property of effect.getKeyframes().flatMap(Object.keys)) {
					if (!timing.includes(property)) seen.add(property);
				}
			}
			requestAnimationFrame(sample);
		};
		sample();
		return seen;
	});

test('home has no Back control', async ({ page }) => {
	await page.goto('/');

	await expect(back(page)).toHaveCount(0);
});

test('inner pages show Back in the dock at the bottom centre', async ({ page }) => {
	await page.goto(essay);
	await expect(back(page)).toBeVisible();
	await expect(back(page)).toHaveAttribute('href', '/');
	const viewport = page.viewportSize()!;
	const box = (await back(page).boundingBox())!;
	expect(box.y).toBeGreaterThan(viewport.height - 80);
	const dockBox = (await dock(page).boundingBox())!;
	expect(Math.abs(dockBox.x + dockBox.width / 2 - viewport.width / 2)).toBeLessThan(2);

	await page.evaluate(() => window.scrollTo({ top: window.innerHeight + 1, behavior: 'instant' }));
	await expect(page.getByRole('button', { name: 'Back to top' })).toBeVisible();
	const scrolledBox = (await back(page).boundingBox())!;
	expect(Math.abs(scrolledBox.x - box.x)).toBeLessThanOrEqual(1);

	await page.goto('/singularity');
	await expect(back(page)).toBeVisible();

	await page.goto('/game-of-life');
	await expect(back(page)).toBeVisible();
});

test('the essay page dock offers the colour theme toggle', async ({ page }) => {
	await page.goto(essay);

	await expect(page.getByRole('button', { name: 'Toggle colour theme' })).toBeVisible();
});

test('Back from The Observatory returns home', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('navigation', { name: 'Footer' }).locator('a[href="/game-of-life"]')).toHaveCount(0);
	await observatory(page).click();
	await expect(page).toHaveURL('/observatory');
	await expect(page.getByRole('link', { name: 'The Game of Life' })).toHaveAttribute('href', '/game-of-life');
	await expect(back(page)).toBeVisible();
	await back(page).click();
	await expect(page).toHaveURL('/');
});

test('a direct visit to the Game of Life uses home as the Back href', async ({ page }) => {
	await page.goto('/game-of-life');

	await expect(back(page)).toHaveAttribute('href', '/');
	await back(page).click();
	await expect(page).toHaveURL('/');
});

test('an essay opened from far down the home page starts at its top without scrolling there', async ({
	page
}) => {
	await page.goto('/');
	const card = page.locator(`#blog a[href="${essay}"]`);
	await card.scrollIntoViewIfNeeded();
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
	const positions = await page.evaluateHandle((path) => {
		const seen: number[] = [];
		window.addEventListener('scroll', () => {
			if (location.pathname === path) seen.push(Math.round(window.scrollY));
		});
		return seen;
	}, essay);
	await card.click();
	await expect(page).toHaveURL(essay);
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
	expect((await positions.jsonValue()).filter((y) => y > 0)).toEqual([]);
});

test('Back follows section anchors after a direct essay visit', async ({ page }) => {
	await page.goto(essay);
	await contents(page, 's4').click();
	await expect(page).toHaveURL(`${essay}#s4`);
	await back(page).click();
	await expect(page).toHaveURL(essay);
	await page.goForward();
	await expect(page).toHaveURL(`${essay}#s4`);
	await back(page).click();
	await expect(page).toHaveURL(essay);
	await back(page).click();
	await expect(page).toHaveURL('/');
});

test('Back restores the essay anchor and reading position after Game of Life', async ({ page }) => {
	await page.goto(essay);
	await contents(page, 's4').click();
	await expect
		.poll(() => page.locator('#s4').evaluate((node) => Math.abs(node.getBoundingClientRect().top)))
		.toBeLessThan(1);
	const play = page.getByRole('link', { name: 'Play Game of Life' });
	await play.hover();
	const readingPosition = () => page.evaluate(() => window.scrollY);
	const left = await readingPosition();
	await play.click();
	await expect(page).toHaveURL('/game-of-life');
	await expect(page.getByRole('heading', { name: 'Game of Life', exact: true })).toBeVisible();
	await back(page).click();
	await expect(page).toHaveURL(`${essay}#s4`);
	await page.waitForTimeout(700);
	expect(await readingPosition()).toBeCloseTo(left, -1);
	await expect
		.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior))
		.toBe('smooth');
});

test('Back follows multiple anchors and a replaced forward history', async ({ page }) => {
	await page.goto(essay);
	await contents(page, 's4').click();
	await expect(page).toHaveURL(`${essay}#s4`);
	await contents(page, 's5').click();
	await expect(page).toHaveURL(`${essay}#s5`);
	await back(page).click();
	await expect(page).toHaveURL(`${essay}#s4`);
	await contents(page, 's6').click();
	await expect(page).toHaveURL(`${essay}#s6`);
	await back(page).click();
	await expect(page).toHaveURL(`${essay}#s4`);
	await back(page).click();
	await expect(page).toHaveURL(essay);
	await back(page).click();
	await expect(page).toHaveURL('/');
});

test('Back after returning to a direct entry still falls back to home', async ({ page }) => {
	await page.goto(essay);
	await page.getByRole('link', { name: 'Play Game of Life' }).click();
	await expect(page).toHaveURL('/game-of-life');
	await back(page).click();
	await expect(page).toHaveURL(essay);
	await back(page).click();
	await expect(page).toHaveURL('/');
});

test('the Menu label stays still when Back to top appears and the menu opens', async ({ page }) => {
	await page.goto('/');
	const label = indexToggle(page).getByText('Menu', { exact: true });
	const positions = await label.evaluateHandle((node) => {
		const seen: number[] = [];
		const sample = () => {
			seen.push(node.getBoundingClientRect().x);
			requestAnimationFrame(sample);
		};
		sample();
		return seen;
	});
	await page.locator('#benchmarks').evaluate((node) => node.scrollIntoView({ behavior: 'instant' }));
	await expect(page.getByRole('button', { name: 'Back to top' })).toBeVisible();
	await indexToggle(page).click();
	await expect(indexToggle(page)).toHaveAttribute('aria-expanded', 'true');
	const travelled = await positions.evaluate(async (seen) => {
		await new Promise(requestAnimationFrame);
		return Math.max(...seen) - Math.min(...seen);
	});
	expect(travelled).toBeLessThanOrEqual(1);
});

test('the closed dock changes size without animating layout', async ({ page }) => {
	const top = page.getByRole('button', { name: 'Back to top' });
	const scrollTo = (screens: number) =>
		page.evaluate((y) => window.scrollTo({ top: y * window.innerHeight, behavior: 'instant' }), screens);
	const paintOnly = ['backgroundColor', 'clipPath', 'color', 'opacity', 'transform', 'visibility'];
	await page.goto('/');
	const motion = await dockMotion(page);
	const steps = [
		{ change: () => scrollTo(1.1), settled: () => expect(top).toBeVisible() },
		{ change: () => scrollTo(0), settled: () => expect(top).toHaveCount(0) },
		{
			change: () => observatory(page).dispatchEvent('click'),
			settled: () => expect(back(page)).toBeVisible()
		},
		{ change: () => back(page).click(), settled: () => expect(back(page)).toHaveCount(0) }
	];
	for (const { change, settled } of steps) {
		await motion.evaluate((seen) => seen.clear());
		await change();
		await settled();
		await expect.poll(() => motion.evaluate((seen) => [...seen])).toContain('transform');
		await expect.poll(() => dock(page).evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
		const animated = await motion.evaluate((seen) => [...seen]);
		expect(animated.filter((property) => !paintOnly.includes(property))).toEqual([]);
	}
});

test('the dock opens the site index and navigates from it', async ({ page }) => {
	await page.goto('/');
	for (const shortcut of ['/', 'Control+k']) {
		await page.keyboard.press(shortcut);
		await expect(page.locator('dialog[open]')).toHaveCount(0);
	}
	await expect(page.locator('#skills')).toContainText('Linux');
	await expect(page.locator('#skills')).not.toContainText('Linux/WSL');
	await indexToggle(page).click();
	await expect(indexToggle(page)).toHaveAttribute('aria-expanded', 'true');
	await expect(
		dock(page).getByRole('link', { name: 'Agent Browsers', exact: true })
	).toHaveAttribute('href', '/benchmarks/agent-browsers');
	const tools = dock(page).getByRole('list', { name: 'Tools', exact: true });
	await expect(tools.getByRole('listitem')).toHaveText('Coming Soon');
	await expect(tools.getByRole('link')).toHaveCount(0);
	await expect(dock(page)).not.toContainText('2026');
	await expect(dock(page)).not.toContainText('Singularity');
	await expect(dock(page)).not.toContainText('plates');
	await expect(dock(page)).not.toContainText('Open the gallery');
	await expect(dock(page)).not.toContainText('Elsewhere');
	await expect(dock(page).getByRole('button', { name: 'Gallery', exact: true })).toBeVisible();
	for (const social of ['GitHub', 'LinkedIn', 'ITarchitects']) {
		await expect(dock(page).getByRole('link', { name: social, exact: true }).locator('svg')).toBeVisible();
	}
	await expect(dock(page).locator('.ita-badge rect')).toHaveCSS('fill', 'rgb(12, 12, 13)');
	const link = dock(page).getByRole('link', { name: 'The Programmers of the Universe', exact: true });
	await expect(link).toBeVisible();
	await link.click();
	await expect(page).toHaveURL(essay);
	await expect(indexToggle(page)).toHaveAttribute('aria-expanded', 'false');
	await indexToggle(page).click();
	await expect(link).toHaveAttribute('aria-current', 'page');
	await expect(dock(page).locator('.ita-badge rect')).toHaveCSS('fill', 'rgb(239, 237, 233)');
});

test('the benchmark is public at its canonical URL', async ({ request }) => {
	const benchmark = '/benchmarks/agent-browsers';
	for (const path of [benchmark, `${benchmark}/`, '/benchmarks', '/benchmarks/']) {
		const response = await request.get(path);
		expect(response.status(), path).toBe(200);
		expect(response.url(), path).toMatch(/\/benchmarks\/agent-browsers$/);
		expect(await response.text()).toContain('AI Agent Browser Benchmarks');
	}
	const redirect = await request.get('/benchmarks', { maxRedirects: 0 });
	expect(redirect.status()).toBe(308);
	const markdown = await request.get(`${benchmark}.md`);
	expect(markdown.status()).toBe(200);
	expect(markdown.headers()['content-type']).toContain('text/markdown');
	expect(await markdown.text()).toContain('# AI Agent Browser Benchmarks');
});

const benchmarkTabs = (page: Page) => page.getByRole('navigation', { name: 'Benchmark results' });
const benchmarkTab = (page: Page, name: string) =>
	benchmarkTabs(page).getByRole('link', { name, exact: true });

test('legacy benchmark hashes forward to their sub-route and tabs navigate', async ({ page }) => {
	await page.goto('/benchmarks/agent-browsers#chart-s1-peak-ram');
	await expect(page).toHaveURL('/benchmarks/agent-browsers/memory#chart-s1-peak-ram');
	const memory = benchmarkTab(page, 'Memory');
	await expect(memory).toHaveAttribute('aria-current', 'page');
	await expect(benchmarkTabs(page).locator('[aria-current="page"]')).toHaveCount(1);
	await expect(page.locator('h1')).toHaveText('Browser and Driver RAM Benchmarks');
	for (const id of ['chart-s0-idle-rss', 'chart-s1-peak-ram', 'chart-s2b-peak-rss']) {
		await expect(page.locator(`#${id}`)).toBeVisible();
	}
	await benchmarkTab(page, 'Models').click();
	await expect(page).toHaveURL('/benchmarks/agent-browsers/models');
	await expect(benchmarkTab(page, 'Models')).toHaveAttribute('aria-current', 'page');
	await expect(memory).not.toHaveAttribute('aria-current');
	await expect(page.locator('h1')).toHaveText('Best LLM Models for Driving a Browser');
	await expect(page.locator('main th').filter({ hasText: /\b(memory|RAM|RSS)\b/i })).toHaveCount(0);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		'href',
		'https://marklongden.com/benchmarks/agent-browsers/models'
	);
	await memory.click();
	await expect(page).toHaveURL('/benchmarks/agent-browsers/memory');
	await expect(page.locator('#chart-s1-peak-ram')).toBeVisible();

	await page.goto('/benchmarks/agent-browsers#panel-features');
	await expect(page).toHaveURL('/benchmarks/agent-browsers/data#panel-features');
	await expect(benchmarkTab(page, 'Data')).toHaveAttribute('aria-current', 'page');

	await page.goto('/benchmarks/agent-browsers#si-reason-1');
	await expect(page).toHaveURL('/benchmarks/agent-browsers/signed-in#si-reason-1');
	await expect(benchmarkTab(page, 'Signed-In')).toHaveAttribute('aria-current', 'page');
});

test('benchmark data tables sort by clicked column headers', async ({ page }) => {
	await page.goto('/benchmarks/agent-browsers');
	await benchmarkTab(page, 'Drivers').click();
	await expect(page).toHaveURL('/benchmarks/agent-browsers/drivers');
	await page.locator('#chart-s3-bsk summary').click();

	const bskRegion = page.getByRole('region', { name: 'BrowserSkill CLI vs MCP' });
	const bskTable = bskRegion.locator('table');
	const cliMedianButton = bskTable.getByRole('button', { name: 'CLI five-task sum (s)' });
	const cliMedianHeader = bskTable.locator('thead th', { hasText: 'CLI five-task sum (s)' });
	const cliPassedButton = bskTable.getByRole('button', { name: 'CLI passed' });
	const cliPassedHeader = bskTable.locator('thead th', { hasText: 'CLI passed' });
	const cliSizeButton = bskTable.getByRole('button', { name: 'CLI Wikipedia sync (B)' });
	const rowNames = () => bskTable.locator('tbody th[scope="row"]').allTextContents();

	await cliMedianButton.click();
	await expect(cliMedianHeader).toHaveAttribute('aria-sort', 'ascending');
	await expect(cliMedianButton).toBeFocused();
	await expect(bskRegion.getByRole('status')).toHaveText(
		'Sorted by CLI five-task sum (s), ascending, 13 rows'
	);
	let names = await rowNames();
	expect(names[0]?.trim()).toBe('Cra');
	expect(names.at(-1)?.trim()).toBe('Chromium');

	await cliMedianButton.click();
	await expect(cliMedianHeader).toHaveAttribute('aria-sort', 'descending');
	names = await rowNames();
	expect(names[0]?.trim()).toBe('Vivaldi');
	expect(names.at(-1)?.trim()).toBe('Chromium');

	await cliPassedButton.click();
	await expect(cliPassedHeader).toHaveAttribute('aria-sort', 'ascending');
	await expect(cliMedianHeader).not.toHaveAttribute('aria-sort');
	names = await rowNames();
	expect(names[0]?.trim()).toBe('Vivaldi');

	await cliSizeButton.click();
	names = await rowNames();
	expect(names[0]?.trim()).toBe('Chrome');

	await page.locator('summary', { hasText: 'Desktop control tools' }).click();
	await page.locator('#chart-desktop-duel summary').click();
	const desktopRegion = page.getByRole('region', {
		name: 'Results on the synthetic test window (median of 5 runs)'
	});
	await expect(desktopRegion.locator('thead button')).toHaveCount(0);

	await benchmarkTab(page, 'Signed-In').click();
	await expect(page).toHaveURL('/benchmarks/agent-browsers/signed-in');
	await page.locator('#signed-in-session-expiry summary').click();
	const s1dTable = page.locator('#table-signed-in-s1d table');
	const cdpButton = s1dTable.getByRole('button', { name: 'Raw CDP S1d (5 runs)' });
	const s1dNames = () => s1dTable.locator('tbody th[scope="row"]').allTextContents();

	await cdpButton.click();
	expect((await s1dNames()).at(-1)?.trim()).toBe('Helium');
	await cdpButton.click();
	expect((await s1dNames()).at(-1)?.trim()).toBe('Helium');

	await expect(benchmarkTab(page, 'Features')).toHaveCount(0);
	await benchmarkTab(page, 'Data').click();
	await expect(page).toHaveURL('/benchmarks/agent-browsers/data');
	const featuresSection = page.locator('main #features');
	const featuresTable = featuresSection.locator('table').first();
	const nameHeader = featuresTable.locator('thead th').first();
	await nameHeader.locator('button').click();
	await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
	await featuresSection.getByRole('button', { name: /^Local Browsers\b/ }).click();
	await expect(nameHeader).not.toHaveAttribute('aria-sort');
	expect(await featuresTable.locator('tbody tr').count()).toBeGreaterThan(0);
});

test('the keyboard opens and closes the site index without motion', async ({ page }) => {
	await page.goto(essay);
	const toggle = indexToggle(page);
	const home = dock(page).getByRole('link', { name: 'Mark Longden', exact: true });
	const motion = await dockMotion(page);
	const moved = () =>
		motion.evaluate((seen) => ['clipPath', 'opacity', 'transform'].filter((property) => seen.has(property)));
	const closed = async () => {
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(home).toBeHidden();
	};
	await toggle.focus();
	for (const key of ['Enter', 'Space']) {
		await page.keyboard.press(key);
		await expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await expect(home).toBeFocused();
		await page.keyboard.press('Escape');
		await closed();
		await expect(toggle).toBeFocused();

		await page.keyboard.press(key);
		await expect(home).toBeFocused();
		await toggle.focus();
		await page.keyboard.press(key);
		await closed();
	}
	await page.keyboard.press('Enter');
	await expect(home).toBeFocused();
	await page.keyboard.press('Shift+Tab');
	await closed();
	expect(await moved()).toEqual([]);

	await toggle.click();
	await expect.poll(moved).toContain('clipPath');
});

test('the reading spine marks the section in view', async ({ page }) => {
	await page.goto(essay);
	const spine = page.getByRole('navigation', { name: 'Reading progress' });
	const sections = await page.getByRole('navigation', { name: 'Contents' }).getByRole('link').count();
	expect(sections).toBeGreaterThan(3);
	await expect(spine.getByRole('link')).toHaveCount(sections);
	await contents(page, 's4').click();
	await expect(spine.locator('a[href="#s4"]')).toHaveAttribute('aria-current', 'location');
	await expect(spine.locator('a[aria-current]')).toHaveCount(1);

	const initialWidth = await spine.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--spine-w')));
	await spine.locator('.spine-label > span:last-child').first().evaluate((el) => {
		el.textContent = 'Eine deutlich laengere uebersetzte Kapitelueberschrift';
	});
	await expect
		.poll(() => spine.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--spine-w'))))
		.toBeGreaterThan(initialWidth);
});

test('benchmark tables preserve sort order after cell text is translated', async ({ page }) => {
	await page.goto('/benchmarks/agent-browsers/drivers');
	await page.locator('#chart-s3-bsk summary').click();

	const bskRegion = page.getByRole('region', { name: 'BrowserSkill CLI vs MCP' });
	const bskTable = bskRegion.locator('table');
	await bskTable.locator('tbody td').evaluateAll((cells) => {
		for (const cell of cells) {
			if (cell.textContent?.trim() === 'n/a') cell.textContent = '不适用';
			else if (cell.textContent) cell.textContent = `${cell.textContent.trim()} 秒`;
		}
	});

	const cliMedianButton = bskTable.getByRole('button', { name: 'CLI five-task sum (s)' });
	const rowNames = () => bskTable.locator('tbody th[scope="row"]').allTextContents();

	await cliMedianButton.click();
	expect((await rowNames())[0]?.trim()).toBe('Cra');
	expect((await rowNames()).at(-1)?.trim()).toBe('Chromium');

	await cliMedianButton.click();
	expect((await rowNames())[0]?.trim()).toBe('Vivaldi');
	expect((await rowNames()).at(-1)?.trim()).toBe('Chromium');
});

test('Back before an essay has opened keeps the home page on screen', async ({ page }) => {
	await page.goto('/');
	await expect.poll(() => page.evaluate(() => history.state !== null)).toBe(true);
	const settled = page.evaluate(
		() =>
			new Promise<void>((resolve) => {
				const push = history.pushState.bind(history);
				history.pushState = (...entry) => {
					push(...entry);
					history.back();
				};
				const start = document.startViewTransition.bind(document);
				document.startViewTransition = (update) => {
					const transition = start(update);
					transition.finished.then(resolve, () => resolve());
					return transition;
				};
			})
	);
	await page.locator('#blog a').first().click();
	await settled;
	await expect(page).toHaveURL('/');
	await expect(page.locator('.hero-title')).toBeVisible();
});

test('the writing card opens the essay and Back returns to it', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await page.goto('/');
	await page.locator('#blog h3').click();
	await expect(page).toHaveURL(essay);
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await back(page).click();
	await expect(page).toHaveURL('/');
	await expect(page.locator('#blog h3')).toBeInViewport();
	expect(errors).toEqual([]);
});

test('Back after a swipe the browser animated does not animate the page again', async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(PopStateEvent.prototype, 'hasUAVisualTransition', { value: true });
		const start = Document.prototype.startViewTransition;
		Document.prototype.startViewTransition = function (update) {
			performance.mark('page animation');
			return start.call(this, update);
		};
	});
	const animations = () =>
		page.evaluate(() => performance.getEntriesByName('page animation').length);
	await page.goto('/');
	await page.locator('#blog h3').click();
	await expect(page.getByRole('navigation', { name: 'Contents' })).toBeVisible();
	expect(await animations()).toBe(1);
	await page.goBack();
	await expect(page.locator('.hero-title')).toBeVisible();
	expect(await animations()).toBe(1);
});
