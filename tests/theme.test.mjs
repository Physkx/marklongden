import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';

import { defaultThemeFor, getStoredTheme, NO_FLASH_SCRIPT, toggleTheme } from '../src/lib/theme.ts';

const paths = ['/', '/blog', '/blog/x', '/blogging'];

function flashTheme(pathname, stored = null) {
	let stamped = null;
	vm.runInNewContext(NO_FLASH_SCRIPT, {
		location: { pathname },
		localStorage: {
			getItem(key) {
				assert.equal(key, 'ml-theme');
				return stored;
			}
		},
		document: {
			documentElement: {
				setAttribute(name, value) {
					if (name === 'data-theme') stamped = value;
				}
			}
		}
	});
	return stamped;
}

function withBrowser(pathname, stored, run) {
	const storage = new Map(stored ? [['ml-theme', stored]] : []);
	const stamped = { theme: null };
	const previous = { window: globalThis.window, document: globalThis.document };
	globalThis.window = {
		localStorage: {
			getItem: (key) => storage.get(key) ?? null,
			setItem: (key, value) => storage.set(key, value)
		},
		location: { pathname }
	};
	globalThis.document = {
		documentElement: {
			getAttribute: (name) => (name === 'data-theme' ? stamped.theme : null),
			setAttribute(name, value) {
				if (name === 'data-theme') stamped.theme = value;
			},
			removeAttribute() {},
			getBoundingClientRect() {}
		}
	};
	try {
		run(storage, stamped);
	} finally {
		for (const key of ['window', 'document']) {
			if (previous[key] === undefined) delete globalThis[key];
			else globalThis[key] = previous[key];
		}
	}
}

test('NO_FLASH_SCRIPT and defaultThemeFor agree on the route defaults', () => {
	assert.equal(defaultThemeFor('/'), 'dark');
	assert.equal(defaultThemeFor('/blog'), 'light');
	assert.equal(defaultThemeFor('/blog/x'), 'light');
	assert.equal(defaultThemeFor('/blogging'), 'dark');
	for (const path of paths) {
		assert.equal(flashTheme(path), defaultThemeFor(path), path);
	}
});

test('a stored ml-theme wins over the route default', () => {
	assert.equal(flashTheme('/blog/x', 'dark'), 'dark');
	assert.equal(flashTheme('/', 'light'), 'light');
	withBrowser('/blog/x', 'dark', () => {
		assert.equal(getStoredTheme(), 'dark');
	});
	withBrowser('/', null, () => {
		assert.equal(getStoredTheme(), null);
	});
});

test('toggleTheme persists the flipped theme under ml-theme', () => {
	withBrowser('/blog/x', null, (storage, stamped) => {
		assert.equal(toggleTheme(), 'dark');
		assert.equal(storage.get('ml-theme'), 'dark');
		assert.equal(stamped.theme, 'dark');
		assert.equal(toggleTheme(), 'light');
		assert.equal(storage.get('ml-theme'), 'light');
		assert.equal(stamped.theme, 'light');
	});
});
