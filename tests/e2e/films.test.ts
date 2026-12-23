import { expect, test } from '@playwright/test';

test('a film request returns exactly the bytes asked for', async ({ request }) => {
	const film = '/film/fig-tribar.mp4';
	const whole = await (await request.get('/films/fig-tribar.mp4')).body();
	const size = whole.length;
	const middle = size >> 1;

	for (const [range, start, end] of [
		['bytes=0-1', 0, 1],
		['bytes=0-', 0, size - 1],
		['bytes=-500', size - 500, size - 1],
		[`bytes=${middle}-${middle + 999}`, middle, middle + 999],
		[`bytes=${size - 300}-${size + 300}`, size - 300, size - 1]
	] as const) {
		const response = await request.get(film, { headers: { Range: range } });
		expect(response.status(), range).toBe(206);
		expect(response.headers()['content-range'], range).toBe(`bytes ${start}-${end}/${size}`);
		expect(whole.subarray(start, end + 1).equals(await response.body()), range).toBe(true);
	}

	const plain = await request.get(film);
	expect(plain.status()).toBe(200);
	expect(plain.headers()['accept-ranges']).toBe('bytes');
	expect(whole.equals(await plain.body())).toBe(true);

	const past = await request.get(film, { headers: { Range: `bytes=${size}-` } });
	expect(past.status()).toBe(416);
	expect((await request.get('/film/missing.mp4')).status()).toBe(404);
});
