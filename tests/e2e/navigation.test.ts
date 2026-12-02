import { expect, test, type Page } from '@playwright/test';

const essay = '/blog/programmers-of-the-universe';

const back = (page: Page) => page.getByRole('link', { name: 'Back', exact: true });
const dock = (page: Page) => page.getByRole('navigation', { name: 'Site' });
const indexToggle = (page: Page) => page.getByRole('button', { name: /^Site index/ });
const contents = (page: Page, hash: string) =>
	page.getByRole('navigation', { name: 'Contents' }).locator(`a[href="#${hash}"]`);
const palette = (page: Page) => page.getByRole('dialog', { name: 'Go to' });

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

	await page.goto('/singularity');
	await expect(back(page)).toBeVisible();

	await page.goto('/game-of-life');
	await expect(back(page)).toBeVisible();
});

test('the essay page dock offers the colour theme toggle', async ({ page }) => {
	await page.goto(essay);

	await expect(page.getByRole('button', { name: 'Toggle colour theme' })).toBeVisible();
});

test('Back from the Game of Life returns to home when that is where you came from', async ({
	page
}) => {
	await page.goto('/');
	await page.getByRole('link', { name: 'The Game of Life', exact: true }).click();
	await expect(page).toHaveURL('/game-of-life');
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
	await page.getByRole('link', { name: 'Play Game of Life' }).click();
	await expect(page).toHaveURL('/game-of-life');
	await expect(page.getByRole('heading', { name: 'Game of Life', exact: true })).toBeVisible();
	await back(page).click();
	await expect(page).toHaveURL(`${essay}#s4`);
	await expect(page.getByRole('link', { name: 'Play Game of Life' })).toBeInViewport();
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

test('the dock opens the site index and navigates from it', async ({ page }) => {
	await page.goto('/');
	await expect(indexToggle(page)).toHaveAccessibleName('Site index: Home');
	await indexToggle(page).click();
	await expect(indexToggle(page)).toHaveAttribute('aria-expanded', 'true');
	const link = dock(page).getByRole('link', { name: /The Programmers of the Universe/ });
	await expect(link).toBeVisible();
	await link.click();
	await expect(page).toHaveURL(essay);
	await expect(indexToggle(page)).toHaveAttribute('aria-expanded', 'false');
	await expect(indexToggle(page)).toHaveAccessibleName('Site index: Writing');
});

test('Escape closes the site index and returns focus to its toggle', async ({ page }) => {
	await page.goto(essay);
	await indexToggle(page).focus();
	await page.keyboard.press('Enter');
	await expect(indexToggle(page)).toHaveAttribute('aria-expanded', 'true');
	await expect(dock(page).getByRole('link', { name: 'Mark Longden', exact: true })).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(indexToggle(page)).toHaveAttribute('aria-expanded', 'false');
	await expect(indexToggle(page)).toBeFocused();
});

test('the palette opens from the keyboard and goes to a page', async ({ page }) => {
	await page.goto('/');
	await page.keyboard.press('/');
	await expect(palette(page)).toBeVisible();
	const input = page.getByRole('combobox', { name: 'Go to' });
	await expect(input).toBeFocused();
	await input.fill('game life');
	await expect(page.getByRole('option').first()).toHaveAttribute('aria-selected', 'true');
	await expect(page.getByRole('option').first()).toContainText('The Game of Life');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/game-of-life');
	await expect(palette(page)).toBeHidden();
});

test('the palette jumps to an essay section and closes with Escape', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Find' }).click();
	await expect(palette(page)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(palette(page)).toBeHidden();

	await page.keyboard.press('Control+k');
	await expect(palette(page)).toBeVisible();
	await page.getByRole('combobox', { name: 'Go to' }).fill('expression of code');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(`${essay}#s4`);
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
