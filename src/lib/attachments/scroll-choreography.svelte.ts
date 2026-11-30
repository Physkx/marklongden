import type { Attachment } from 'svelte/attachments';

function clamp01(value: number): number {
	return value < 0 ? 0 : value > 1 ? 1 : value;
}

function easeOutCubic(t: number): number {
	return 1 - (1 - t) ** 3;
}

type Subscriber = () => void;

const subscribers = new Set<Subscriber>();
let scheduled = false;
let bound = false;

function flush() {
	scheduled = false;
	for (const fn of subscribers) fn();
}

function schedule() {
	if (scheduled) return;
	scheduled = true;
	requestAnimationFrame(flush);
}

function subscribe(fn: Subscriber): () => void {
	subscribers.add(fn);
	if (!bound) {
		bound = true;
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });
	}
	schedule();
	return () => {
		subscribers.delete(fn);
		if (subscribers.size === 0 && bound) {
			bound = false;
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
		}
	};
}

export function scrollHero(onProgress?: (progress: number) => void): Attachment<HTMLElement> {
	return (node) => {
		let last = -1;

		const update = () => {
			const height = Math.max(1, node.offsetHeight);
			const progress = clamp01(window.scrollY / height);
			if (Math.abs(progress - last) < 0.001) return;
			last = progress;
			node.style.setProperty('--hero-p', progress.toFixed(4));
			onProgress?.(progress);
		};

		const unsub = subscribe(update);
		return () => {
			unsub();
			node.style.removeProperty('--hero-p');
		};
	};
}

export function scrollStage(): Attachment<HTMLElement> {
	return (root) => {
		const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
		if (!targets.length) return;

		const lastValues = new Map<HTMLElement, number>();

		const update = () => {
			const vh = Math.max(1, window.innerHeight);
			const enterStart = vh * 0.96;
			const enterEnd = vh * 0.62;
			const span = Math.max(1, enterStart - enterEnd);

			for (const el of targets) {
				const rect = el.getBoundingClientRect();
				const raw = clamp01((enterStart - rect.top) / span);
				const eased = easeOutCubic(raw);
				const prev = lastValues.get(el);
				if (prev !== undefined && Math.abs(eased - prev) < 0.004) continue;
				lastValues.set(el, eased);
				el.style.setProperty('--reveal', eased.toFixed(4));
			}
		};

		const unsub = subscribe(update);
		return () => {
			unsub();
			for (const el of targets) el.style.removeProperty('--reveal');
		};
	};
}
