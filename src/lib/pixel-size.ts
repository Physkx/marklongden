export function observePixelSize(element: Element, onChange: () => void): () => void {
	const size = new ResizeObserver(onChange);
	size.observe(element);

	let density: MediaQueryList;
	const watchDensity = () => {
		density = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
		density.addEventListener('change', changeDensity, { once: true });
	};
	const changeDensity = () => {
		watchDensity();
		onChange();
	};
	watchDensity();

	return () => {
		size.disconnect();
		density.removeEventListener('change', changeDensity);
	};
}
