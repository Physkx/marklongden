<script lang="ts">
	import { tick } from 'svelte';
	import type { SpineEntry } from '#lib/content/site-index.js';

	let { entries, label }: { entries: readonly SpineEntry[]; label: string } = $props();

	let active = $state(-1);
	let open = $state(false);

	let spine: HTMLElement;
	let list: HTMLOListElement;
	let pointer = 'mouse';

	const anchor = $derived(Math.max(active, 0));

	function track(node: HTMLElement) {
		const sections = entries.map(({ id }) => document.getElementById(id));
		const fills = Array.from(node.querySelectorAll<HTMLElement>('.spine-fill'));
		const labels = Array.from(node.querySelectorAll<HTMLElement>('.spine-label'));
		const native = CSS.supports('animation-timeline: view()');
		const root = document.documentElement;
		let frame = 0;
		let sizeFrame = 0;

		if (native) {
			sections.forEach((section, index) => {
				section?.style.setProperty('view-timeline', `--spine-${index} block`);
				section?.style.setProperty('view-timeline-inset', '40% 59%');
			});
			root.style.setProperty('timeline-scope', entries.map((_, index) => `--spine-${index}`).join(', '));
		}

		function measure() {
			frame = 0;
			const line = window.innerHeight * 0.4;
			let next = -1;
			sections.forEach((section, index) => {
				if (!section) return;
				const box = section.getBoundingClientRect();
				if (box.top <= line) next = index;
				if (!native) {
					const progress = (line - box.top) / box.height;
					fills[index]?.style.setProperty('--p', Math.min(1, Math.max(0, progress)).toFixed(3));
				}
			});
			active = next;
		}

		function schedule() {
			if (!frame) frame = requestAnimationFrame(measure);
		}

		function size() {
			sizeFrame = 0;
			const widest = Math.max(0, ...labels.map((item) => item.getBoundingClientRect().width));
			node.style.setProperty('--spine-w', `${Math.min(widest + 72, window.innerWidth - 24)}px`);
		}

		function scheduleSize() {
			if (!sizeFrame) sizeFrame = requestAnimationFrame(size);
		}

		function onResize() {
			scheduleSize();
			schedule();
		}

		const observer = new ResizeObserver(schedule);
		observer.observe(document.body);
		const labelObserver = new ResizeObserver(scheduleSize);
		for (const item of labels) labelObserver.observe(item);
		const mutationObserver = new MutationObserver(scheduleSize);
		mutationObserver.observe(list, { subtree: true, childList: true, characterData: true });
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', onResize);
		void document.fonts?.ready.then(size);
		size();
		schedule();

		return () => {
			cancelAnimationFrame(frame);
			cancelAnimationFrame(sizeFrame);
			observer.disconnect();
			labelObserver.disconnect();
			mutationObserver.disconnect();
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', onResize);
			if (!native) return;
			for (const section of sections) {
				section?.style.removeProperty('view-timeline');
				section?.style.removeProperty('view-timeline-inset');
			}
			root.style.removeProperty('timeline-scope');
		};
	}

	function onLinkPointerdown(event: PointerEvent) {
		pointer = event.pointerType;
	}

	async function onLinkClick(event: MouseEvent) {
		if (pointer !== 'touch' || open) {
			open = false;
			return;
		}
		event.preventDefault();
		open = true;
		await tick();
		const row = list.children[anchor];
		if (row instanceof HTMLElement) {
			list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
		}
	}

	function onPointerdown(event: PointerEvent) {
		if (open && event.target instanceof Node && !spine.contains(event.target)) open = false;
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && open) open = false;
	}
</script>

<svelte:document onpointerdown={onPointerdown} />
<svelte:window onkeydown={onKeydown} />

<nav class={['spine', open && 'is-open']} aria-label={label} bind:this={spine} {@attach track}>
	<div class="spine-panel" aria-hidden="true"></div>
	<ol bind:this={list}>
		{#each entries as entry, index (entry.id)}
			<li
				class={{ 'is-active': index === active }}
				style:--tl="--spine-{index}"
				style:--d={Math.abs(index - anchor)}
			>
				<a
					href="#{entry.id}"
					aria-current={index === active ? 'location' : undefined}
					onpointerdown={onLinkPointerdown}
					onclick={onLinkClick}
				>
					<span class="spine-label">
						{#if entry.marker}<span class="spine-num">{entry.marker}</span>{/if}
						<span>{entry.title}</span>
					</span>
					<span class="spine-tick" aria-hidden="true"><span class="spine-fill"></span></span>
				</a>
			</li>
		{/each}
	</ol>
</nav>

<style>
	.spine {
		position: fixed;
		top: 50%;
		right: 10px;
		z-index: 70;
		transform: translateY(-50%);
		font-family: var(--serif);
	}

	.spine-panel {
		position: absolute;
		top: -14px;
		right: -6px;
		bottom: -14px;
		width: var(--spine-w, 320px);
		border: 1px solid var(--border);
		border-radius: 16px;
		background: var(--surface);
		opacity: 0;
		transform: translateX(14px);
		pointer-events: none;
		transition:
			opacity 120ms var(--ease-out),
			transform 120ms var(--ease-out);
	}

	.spine ol {
		position: relative;
		display: grid;
		list-style: none;
	}

	.spine li {
		position: relative;
		height: 20px;
	}

	.spine a {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		width: 30px;
		height: 20px;
		border-radius: 4px;
		color: var(--fg);
		text-decoration: none;
	}

	.spine-tick {
		position: relative;
		display: block;
		width: 16px;
		height: 2px;
		background: var(--border-strong);
		transform: scaleX(0.7);
		transform-origin: right center;
		transition:
			transform 220ms var(--ease-out),
			background-color 220ms ease;
	}

	.spine-fill {
		position: absolute;
		inset: 0;
		background: var(--fg-muted);
		transform: scaleX(var(--p, 0));
		transform-origin: right center;
	}

	.spine li.is-active .spine-tick {
		transform: scaleX(1.6);
	}

	.spine li.is-active .spine-fill {
		background: var(--accent);
	}

	.spine-label {
		position: absolute;
		top: 50%;
		right: 42px;
		display: flex;
		align-items: baseline;
		gap: 12px;
		font-size: 0.9375rem;
		line-height: 20px;
		white-space: nowrap;
		color: var(--fg);
		clip-path: inset(-4px -4px -4px 100%);
		transform: translate(8px, -50%);
		pointer-events: none;
		transition:
			clip-path 120ms var(--ease-out),
			transform 120ms var(--ease-out),
			color 220ms ease;
	}

	.spine-num {
		min-width: 2.6em;
		font-family: var(--mono);
		font-size: 0.6875rem;
		color: var(--fg-muted);
		text-align: right;
	}

	.spine li.is-active .spine-label {
		color: var(--accent-strong);
	}

	.spine:is(:has(:focus-visible), .is-open) .spine-panel {
		opacity: 1;
		transform: none;
		pointer-events: auto;
		transition:
			opacity 220ms var(--ease-out),
			transform 220ms var(--ease-out);
	}

	.spine:is(:has(:focus-visible), .is-open) .spine-label {
		clip-path: inset(-4px);
		transform: translate(0, -50%);
		pointer-events: auto;
		transition:
			clip-path 220ms var(--ease-out) calc(var(--d, 0) * 16ms),
			transform 220ms var(--ease-out) calc(var(--d, 0) * 16ms),
			color 220ms ease;
	}

	@media (hover: hover) {
		.spine a:hover .spine-tick {
			transform: scaleX(1.1);
		}

		.spine li.is-active a:hover .spine-tick {
			transform: scaleX(1.6);
		}

		.spine a:hover .spine-label {
			color: var(--accent-strong);
		}

		.spine:hover .spine-panel {
			opacity: 1;
			transform: none;
			pointer-events: auto;
			transition:
				opacity 220ms var(--ease-out),
				transform 220ms var(--ease-out);
		}

		.spine:hover .spine-label {
			clip-path: inset(-4px);
			transform: translate(0, -50%);
			pointer-events: auto;
			transition:
				clip-path 220ms var(--ease-out) calc(var(--d, 0) * 16ms),
				transform 220ms var(--ease-out) calc(var(--d, 0) * 16ms),
				color 220ms ease;
		}
	}

	.spine.is-open {
		top: 16px;
		bottom: 76px;
		transform: none;
	}

	.spine.is-open .spine-panel {
		top: 0;
		bottom: 0;
	}

	.spine.is-open ol {
		width: calc(var(--spine-w, 320px) - 12px);
		height: 100%;
		padding-block: 8px;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: none;
	}

	.spine.is-open li {
		height: auto;
	}

	.spine.is-open a {
		gap: 16px;
		width: 100%;
		height: auto;
		min-height: 44px;
		padding-left: 16px;
	}

	.spine.is-open .spine-label {
		position: static;
		min-width: 0;
		white-space: normal;
		text-align: right;
		transform: none;
	}

	@supports (animation-timeline: view()) {
		.spine-fill {
			animation: spine-fill linear both;
			animation-timeline: var(--tl);
			animation-range: cover 0% cover 100%;
		}
	}

	@keyframes spine-fill {
		from {
			transform: scaleX(0);
		}

		to {
			transform: scaleX(1);
		}
	}

	@media (max-width: 1023px) {
		.spine {
			right: 3px;
		}

		.spine a {
			width: 20px;
		}

		.spine-tick {
			width: 10px;
		}
	}

	@media print {
		.spine {
			display: none;
		}
	}
</style>
