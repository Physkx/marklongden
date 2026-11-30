import { expect, test, type Page } from '@playwright/test';

const back = (page: Page) => page.getByRole('link', { name: 'Back', exact: true });

test('home has no Back control', async ({ page }) => {
	await page.goto('/');

	await expect(back(page)).toHaveCount(0);
});

test('inner pages show Back at the bottom left', async ({ page }) => {
	await page.goto('/blog/programmers-of-the-universe');
	await expect(back(page)).toBeVisible();
	await expect(back(page)).toHaveAttribute('href', '/');
	const box = await back(page).boundingBox();
	expect(box).not.toBeNull();
	expect(box!.x).toBeLessThan(40);
	expect(box!.y).toBeGreaterThan(500);

	await page.goto('/svg-animation');
	await expect(back(page)).toBeVisible();

	await page.goto('/singularity');
	await expect(back(page)).toBeVisible();

	await page.goto('/game-of-life');
	await expect(back(page)).toBeVisible();
	const lifeBox = await back(page).boundingBox();
	expect(lifeBox).not.toBeNull();
	expect(lifeBox!.x).toBeLessThan(40);
	expect(lifeBox!.y).toBeGreaterThan(500);
});

test('the essay page toolbar offers the colour theme toggle', async ({ page }) => {
	await page.goto('/blog/programmers-of-the-universe');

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
	const essay = '/blog/programmers-of-the-universe';
	await page.goto(essay);
	await page.locator('a[href="#s4"]').click();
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
	const essay = '/blog/programmers-of-the-universe';
	await page.goto(essay);
	await page.locator('a[href="#s4"]').click();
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
	const essay = '/blog/programmers-of-the-universe';
	await page.goto(essay);
	await page.locator('a[href="#s4"]').click();
	await expect(page).toHaveURL(`${essay}#s4`);
	await page.locator('a[href="#s5"]').click();
	await expect(page).toHaveURL(`${essay}#s5`);
	await back(page).click();
	await expect(page).toHaveURL(`${essay}#s4`);
	await page.locator('a[href="#s6"]').click();
	await expect(page).toHaveURL(`${essay}#s6`);
	await back(page).click();
	await expect(page).toHaveURL(`${essay}#s4`);
	await back(page).click();
	await expect(page).toHaveURL(essay);
	await back(page).click();
	await expect(page).toHaveURL('/');
});

test('Back after returning to a direct entry still falls back to home', async ({ page }) => {
	const essay = '/blog/programmers-of-the-universe';
	await page.goto(essay);
	await page.getByRole('link', { name: 'Play Game of Life' }).click();
	await expect(page).toHaveURL('/game-of-life');
	await back(page).click();
	await expect(page).toHaveURL(essay);
	await back(page).click();
	await expect(page).toHaveURL('/');
});
