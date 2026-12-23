import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';

import { isMissingFile, SCRIPT_RETRY } from '../src/lib/script-retry.ts';

const missing = new TypeError('Failed to fetch dynamically imported module: https://site.test/a.js');

async function failedLoad(store, { reason = missing, fetchPage = async () => ({ ok: true }) } = {}) {
	const waits = [];
	let reloads = 0;
	const window = {};
	vm.runInNewContext(SCRIPT_RETRY, {
		window,
		sessionStorage: store,
		location: { href: 'https://site.test/', reload: () => reloads++ },
		fetch: fetchPage,
		setTimeout: (run, wait) => {
			waits.push(wait);
			run();
		}
	});
	window.onunhandledrejection({ reason });
	await new Promise((resolve) => setImmediate(resolve));
	return { waits, reloads };
}

function memoryStore() {
	const items = new Map();
	return {
		getItem: (key) => items.get(key) ?? null,
		setItem: (key, value) => items.set(key, String(value))
	};
}

test('a missing script reloads with growing waits for over 30 seconds, then stops', async () => {
	const store = memoryStore();
	const waits = [];
	for (let load = 0; load < 6; load++) {
		const result = await failedLoad(store);
		assert.equal(result.reloads, 1);
		waits.push(...result.waits);
	}
	assert.deepEqual(waits, waits.toSorted((a, b) => a - b));
	assert.ok(waits.reduce((sum, wait) => sum + wait, 0) > 30_000);
	assert.deepEqual(await failedLoad(store), { waits: [], reloads: 0 });
});

test('an unreachable page is never reloaded', async () => {
	const offline = await failedLoad(memoryStore(), {
		fetchPage: async () => {
			throw new TypeError('offline');
		}
	});
	assert.equal(offline.reloads, 0);
	assert.equal(offline.waits.length, 6);
});

test('blocked storage never reloads, because nothing would stop the loop', async () => {
	const blocked = {
		getItem: () => {
			throw new Error('blocked');
		}
	};
	assert.equal((await failedLoad(blocked)).reloads, 0);
});

test('only missing files trigger a reload', async () => {
	assert.equal((await failedLoad(memoryStore(), { reason: new Error('bug') })).reloads, 0);
	assert.equal((await failedLoad(memoryStore(), { reason: null })).reloads, 0);
	assert.equal(isMissingFile(new Error('bug')), false);
	assert.equal(isMissingFile(missing), true);
});
