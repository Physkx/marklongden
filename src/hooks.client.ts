import { navigating } from '$app/state';
import type { HandleClientError } from '@sveltejs/kit/hooks';
import { isMissingFile } from '#lib/script-retry.js';

let leavingFor: typeof navigating.to = null;

export const handleError: HandleClientError = ({ error }) => {
	if (!isMissingFile(error)) return;
	const { to } = navigating;
	if (to && to !== leavingFor) {
		leavingFor = to;
		location.href = to.url.href;
	}
	throw error;
};
