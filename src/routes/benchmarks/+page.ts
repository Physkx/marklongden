import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import type { PageLoad } from './$types';

export const prerender = true;

export const load: PageLoad = () => {
	redirect(308, resolve('/benchmarks/agent-browsers'));
};
