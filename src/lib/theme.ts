type Theme = 'dark' | 'light';

const THEME_STORAGE_KEY = 'ml-theme';

export function defaultThemeFor(pathname: string): Theme {
	return pathname === '/blog' || pathname.startsWith('/blog/') ? 'light' : 'dark';
}

export const NO_FLASH_SCRIPT = `(function(){var d=/^\\/blog(\\/|$)/.test(location.pathname)?'light':'dark';var t;try{t=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(t!=='light'&&t!=='dark')t=d;document.documentElement.setAttribute('data-theme',t)})();`;

export function getStoredTheme(): Theme | null {
	try {
		const t = window.localStorage.getItem(THEME_STORAGE_KEY);
		return t === 'light' || t === 'dark' ? t : null;
	} catch {
		return null;
	}
}

function resolveTheme(pathname: string = window.location.pathname): Theme {
	return getStoredTheme() ?? defaultThemeFor(pathname);
}

export function applyTheme(theme: Theme): void {
	const root = document.documentElement;
	if (root.getAttribute('data-theme') === theme) return;
	root.setAttribute('data-theme-swap', '');
	root.setAttribute('data-theme', theme);
	root.getBoundingClientRect();
	root.removeAttribute('data-theme-swap');
}

export function currentTheme(): Theme {
	return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function observeTheme(onChange: () => void): () => void {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['data-theme']
	});
	return () => observer.disconnect();
}

export function syncRouteTheme(pathname: string): void {
	if (!getStoredTheme()) applyTheme(defaultThemeFor(pathname));
}

function setTheme(theme: Theme): void {
	try {
		window.localStorage.setItem(THEME_STORAGE_KEY, theme);
	} catch {
	}
	applyTheme(theme);
}

export function toggleTheme(): Theme {
	const next: Theme = resolveTheme() === 'dark' ? 'light' : 'dark';
	setTheme(next);
	return next;
}
