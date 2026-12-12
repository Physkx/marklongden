import { openingFigure } from '#lib/components/benchmarks/opening-figure.js';
import { agentBrowsersRoutes } from '#lib/content/benchmarks/agent-browsers-routes.js';
import type { LayoutServerLoad } from './$types';

export const load = (({ route }) => {
	const current = agentBrowsersRoutes.find(({ path }) => path === route.id);
	return { figure: openingFigure(current?.id ?? 'summary') };
}) satisfies LayoutServerLoad;
