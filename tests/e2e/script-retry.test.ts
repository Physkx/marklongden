import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

const essay = '/blog/programmers-of-the-universe';
const benchmark = '/benchmarks/agent-browsers';

async function pageScript(request: APIRequestContext, path: string) {
	const html = await (await request.get(path)).text();
	const [, node] = html.match(/node_ids: \[[\d, ]*?(\d+)\]/)!;
	return new RegExp(`immutable/nodes/${node}\\.`);
}

async function failOnFirstLoads(page: Page, script: RegExp, loads: number) {
	const seen = { documents: 0, missing: 0 };
	page.on('request', (request) => {
		if (request.isNavigationRequest()) seen.documents++;
	});
	await page.route(script, (route) => {
		if (seen.documents > loads) return route.fallback();
		seen.missing++;
		return route.fulfill({ status: 404, headers: { 'cache-control': 'no-store' } });
	});
	return seen;
}

for (const name of ['page', 'start', 'app']) {
	test(`missing ${name} script: the page stays readable and reloads until it works`, async ({
		page,
		request
	}) => {
		const script =
			name === 'page' ? await pageScript(request, '/') : new RegExp(`immutable/entry/${name}\\.`);
		const seen = await failOnFirstLoads(page, script, 2);
		await page.addInitScript(() =>
			addEventListener('pagehide', () =>
				sessionStorage.setItem('left-readable', String(!!document.querySelector('.hero-title')))
			)
		);
		await page.goto('/');

		await expect.poll(() => seen.documents, { timeout: 15_000 }).toBeGreaterThan(2);
		await expect(async () => {
			expect(await page.evaluate(() => sessionStorage.getItem('ml-script-retries'))).toBeNull();
		}).toPass({ timeout: 15_000 });
		expect(await page.evaluate(() => sessionStorage.getItem('left-readable'))).toBe('true');
		const menu = page.getByRole('button', { name: 'Menu', exact: true });
		await menu.click();
		await expect(menu).toHaveAttribute('aria-expanded', 'true');
	});
}

test('missing script behind a link: a click loads the page in full, a hover does not', async ({
	page,
	request
}) => {
	const seen = await failOnFirstLoads(page, await pageScript(request, essay), 1);
	await page.goto('/');
	const link = page.locator(`#blog a[href$="${essay}"]`).first();
	await link.scrollIntoViewIfNeeded();
	await link.hover();
	await expect.poll(() => seen.missing).toBeGreaterThan(0);
	await page.waitForTimeout(500);
	expect(seen.documents).toBe(1);

	await link.click();
	await page.waitForURL(`**${essay}`);
	await expect(page.locator('h1')).toBeVisible();
	expect(seen.documents).toBeGreaterThan(1);
});

test('missing script behind one link never diverts a click on another link', async ({
	page,
	request
}) => {
	const seen = await failOnFirstLoads(page, await pageScript(request, essay), 1);
	await page.route(await pageScript(request, benchmark), async (route) => {
		await new Promise((resolve) => setTimeout(resolve, 1500));
		await route.fallback();
	});
	await page.goto('/');
	const menu = page.getByRole('button', { name: 'Menu', exact: true });
	await menu.click();
	await expect(menu).toHaveAttribute('aria-expanded', 'true');
	expect(seen.missing).toBe(0);
	await page.locator(`#benchmarks a[href$="${benchmark}"]`).first().dispatchEvent('click');
	await page.locator(`#blog a[href$="${essay}"]`).first().dispatchEvent('mousedown');
	await expect.poll(() => seen.missing).toBeGreaterThan(0);

	await page.waitForURL(`**${benchmark}`);
	await page.waitForTimeout(500);
	expect(new URL(page.url()).pathname).toBe(benchmark);
	await expect(page.locator('h1')).toBeVisible();
});
