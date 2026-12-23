export function observeActive(
	target: Element | null,
	onChange: (active: boolean) => void,
	options?: { rootMargin?: string; threshold?: number }
): { isActive: () => boolean; dispose: () => void } {
	let onScreen = target === null;
	const isActive = () => onScreen && !document.hidden;
	let active = isActive();

	const update = () => {
		const next = isActive();
		if (next === active) return;
		active = next;
		onChange(next);
	};

	let intersection: IntersectionObserver | null = null;
	if (target) {
		intersection = new IntersectionObserver((entries) => {
			const entry = entries.at(-1);
			if (!intersection || !entry) return;
			onScreen = entry.isIntersecting;
			update();
		}, options);
		intersection.observe(target);
	}

	document.addEventListener('visibilitychange', update);

	return {
		isActive,
		dispose: () => {
			intersection?.disconnect();
			intersection = null;
			document.removeEventListener('visibilitychange', update);
		}
	};
}
