import type { Handle } from '@sveltejs/kit/hooks';
import { SCRIPT_RETRY } from '#lib/script-retry.js';
import { NO_FLASH_SCRIPT } from '#lib/theme.js';
import { sourceComment } from '#lib/ascii.js';

export const handle: Handle = async ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) =>
			html
				.replace('<!--ml:no-flash-->', () => NO_FLASH_SCRIPT + SCRIPT_RETRY)
				.replace('<!--ml:ascii-->', () => sourceComment())
	});
