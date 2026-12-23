import type { OnNavigate } from '$app/navigation';
import { essays } from '#lib/content/essays.js';
import { essaySlug } from '#lib/content/site-index.js';

const isEssay = (pathname: string) => essays.some(({ href }) => href === pathname);

function essayBetween(from: string, to: string): string | null {
	if (from === '/' && isEssay(to)) return essaySlug(to);
	if (isEssay(from) && to === '/') return essaySlug(from);
	return null;
}

function inViewport(element: Element): boolean {
	const box = element.getBoundingClientRect();
	return box.bottom > 0 && box.top < window.innerHeight && box.width > 0 && box.height > 0;
}

function nameVisible(keys: readonly string[]): string[] {
	const named: string[] = [];
	for (const key of keys) {
		const element = document.querySelector<HTMLElement>(`[data-morph="${key}"]`);
		if (!element || !inViewport(element)) continue;
		element.style.setProperty('view-transition-name', key);
		element.style.setProperty('view-transition-class', key.split('-')[0]);
		named.push(key);
	}
	return named;
}

function clearNames() {
	for (const element of document.querySelectorAll<HTMLElement>('[data-morph]')) {
		element.style.removeProperty('view-transition-name');
		element.style.removeProperty('view-transition-class');
	}
}

export function morphNavigation(navigation: OnNavigate): Promise<void> | undefined {
	if (navigation.type === 'popstate' && navigation.event.hasUAVisualTransition) return;
	const from = navigation.from?.url.pathname;
	const to = navigation.to?.url.pathname;
	if (!from || !to || typeof document.startViewTransition !== 'function') return;
	const slug = essayBetween(from, to);
	if (!slug) return;
	const keys = nameVisible([`plate-${slug}`, `title-${slug}`]);
	if (!keys.length) return;

	return new Promise((resolve) => {
		const transition = document.startViewTransition(async () => {
			clearNames();
			if (location.pathname !== to) {
				transition.skipTransition();
				return;
			}
			resolve();
			await navigation.complete;
			nameVisible(keys);
		});
		transition.updateCallbackDone.catch(() => {});
		transition.ready.catch(() => {});
		transition.finished.finally(clearNames).catch(() => {});
	});
}
