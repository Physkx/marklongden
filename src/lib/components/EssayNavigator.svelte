<script lang="ts">
	import { onNavigate } from '$app/navigation';

	type Section = {
		id: string;
		numeral: string;
		title: string;
	};

	let { article }: { article: HTMLElement | null } = $props();

	let sections = $state.raw<Section[]>([]);
	let activeIndex = $state(0);
	let progress = $state(0);
	let shown = $state(false);
	let open = $state(false);
	let trigger: HTMLButtonElement | null = null;

	function keepTrigger(element: HTMLButtonElement) {
		trigger = element;
		return () => {
			trigger = null;
		};
	}

	const current = $derived(sections[activeIndex] ?? null);
	const percent = $derived(Math.round(progress * 100));

	onNavigate(() => {
		open = false;
	});

	function track() {
		const root = article;
		if (!root) return;

		const sectionElements = Array.from(root.querySelectorAll<HTMLElement>('section[id]'));
		sections = sectionElements.map((element, idx) => {
			const heading = element.querySelector('h2');
			const numEl = heading?.querySelector('.numeral');
			const rawNumeral = numEl?.textContent?.replace(/\.$/, '').trim() ?? String(idx + 1);
			const fullTitle = heading?.textContent?.trim() ?? element.id;
			const title = numEl
				? fullTitle.slice(numEl.textContent?.length ?? 0).trim()
				: fullTitle;
			return { id: element.id, numeral: rawNumeral, title };
		});

		const toc = root.querySelector<HTMLElement>('nav.toc');
		let frame = 0;

		const measure = () => {
			frame = 0;
			const rect = root.getBoundingClientRect();
			const scrollable = Math.max(1, root.offsetHeight - window.innerHeight);
			const raw = -rect.top / scrollable;
			progress = raw < 0 ? 0 : raw > 1 ? 1 : raw;

			const tocBottom = toc ? toc.getBoundingClientRect().bottom : rect.top + 360;
			shown = tocBottom < 24;

			const probe = window.innerHeight * 0.28;
			let nextIndex = 0;
			for (let i = 0; i < sectionElements.length; i++) {
				if (sectionElements[i].getBoundingClientRect().top <= probe) nextIndex = i;
				else break;
			}
			activeIndex = nextIndex;
		};

		const schedule = () => {
			if (frame) return;
			frame = requestAnimationFrame(measure);
		};

		measure();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });

		return () => {
			if (frame) cancelAnimationFrame(frame);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
		};
	}

	function toggle() {
		open = !open;
		if (!open) trigger?.focus();
	}

	function close() {
		if (!open) return;
		open = false;
		trigger?.focus();
	}

	function jumpTo(id: string) {
		open = false;
		const target = document.getElementById(id);
		if (!target) return;
		const url = new URL(location.href);
		url.hash = `#${id}`;
		history.pushState(history.state, '', url);
		target.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && open) {
			event.preventDefault();
			close();
		}
	}

	function onWindowClick(event: MouseEvent) {
		if (!open) return;
		const target = event.target;
		if (target instanceof Element && target.closest('.essay-nav-shell')) return;
		open = false;
	}
</script>

<svelte:window onkeydown={onKeydown} onclick={onWindowClick} />

<div class="essay-progress-rail" aria-hidden="true" {@attach track}>
	<div class="essay-progress-bar" style:transform="scaleX({progress})"></div>
</div>

{#if current}
	<div class={['essay-nav-shell', shown && 'is-shown']}>
		<button
			type="button"
			class="essay-nav-trigger"
			{@attach keepTrigger}
			aria-expanded={open}
			aria-controls="essay-chapters"
			onclick={toggle}
		>
			<span class="chapter-count">{current.numeral} / {sections.length}</span>
			<span class="chapter-name">{current.title}</span>
			<span class="chapter-pct">{percent}%</span>
			<svg
				class={['chevron', open && 'is-open']}
				width="12"
				height="12"
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				stroke-width="1.6"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<path d="M4 6l4 4 4-4" />
			</svg>
		</button>

		{#if open}
			<div class="essay-nav-drawer" id="essay-chapters" role="region" aria-label="Jump to section">
				<ol>
					{#each sections as section, i (section.id)}
						<li>
							<button
								type="button"
								class={['chapter-item', i === activeIndex && 'is-active']}
								aria-current={i === activeIndex ? 'location' : undefined}
								onclick={() => jumpTo(section.id)}
							>
								<span class="item-num">{section.numeral}</span>
								<span class="item-title">{section.title}</span>
							</button>
						</li>
					{/each}
				</ol>
			</div>
		{/if}
	</div>
{/if}

<style>
	.essay-progress-rail {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: 2px;
		z-index: 85;
		pointer-events: none;
		background: color-mix(in srgb, var(--border) 45%, transparent);
	}

	.essay-progress-bar {
		height: 100%;
		width: 100%;
		background: var(--accent);
		transform-origin: left center;
		will-change: transform;
	}

	.essay-nav-shell {
		position: fixed;
		top: 14px;
		right: 16px;
		z-index: 84;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		transform: translateY(-14px);
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
		max-width: calc(100vw - 32px);
		transition:
			opacity 240ms ease,
			transform 240ms ease,
			visibility 240ms;
	}

	.essay-nav-shell.is-shown {
		transform: translateY(0);
		opacity: 1;
		visibility: visible;
		pointer-events: auto;
	}

	.essay-nav-trigger {
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
		max-width: 100%;
		padding: 0.48rem 0.9rem;
		background: color-mix(in srgb, var(--surface) 94%, transparent);
		color: var(--fg);
		border: 1px solid var(--border);
		border-radius: 999px;
		box-shadow: 0 4px 18px rgba(0, 0, 0, 0.16);
		cursor: pointer;
		font-family: var(--mono);
		font-size: 0.75rem;
		line-height: 1.1;
		transition:
			border-color 200ms ease,
			color 200ms ease;
	}

	.essay-nav-trigger:hover,
	.essay-nav-trigger:focus-visible {
		border-color: var(--border-strong);
		color: var(--fg-strong);
	}

	.chapter-count {
		color: var(--accent);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		flex-shrink: 0;
	}

	.chapter-name {
		font-family: var(--serif);
		font-size: 0.96rem;
		color: var(--fg-strong);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 24ch;
	}

	.chapter-pct {
		color: var(--fg-muted);
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.08em;
		flex-shrink: 0;
	}

	.chevron {
		flex-shrink: 0;
		color: var(--accent);
		transition: transform 200ms ease;
	}

	.chevron.is-open {
		transform: rotate(180deg);
	}

	.essay-nav-drawer {
		margin-top: 8px;
		width: min(360px, calc(100vw - 24px));
		max-height: min(64vh, 460px);
		overflow-y: auto;
		background: var(--surface);
		border: 1px solid var(--border);
		box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22);
		padding: 0.5rem;
	}

	.essay-nav-drawer ol {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.chapter-item {
		width: 100%;
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		padding: 0.5rem 0.7rem;
		text-align: left;
		background: transparent;
		border: 0;
		color: var(--fg);
		cursor: pointer;
		transition:
			background-color 160ms ease,
			color 160ms ease;
	}

	.chapter-item:hover,
	.chapter-item:focus-visible {
		background: var(--surface-2);
		color: var(--fg-strong);
	}

	.chapter-item.is-active {
		background: var(--surface-2);
		color: var(--accent-strong);
	}

	.item-num {
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.12em;
		color: var(--accent);
		min-width: 2.6em;
		flex-shrink: 0;
	}

	.item-title {
		font-family: var(--serif);
		font-size: 0.98rem;
		line-height: 1.35;
	}

	@media (max-width: 1320px) {
		.chapter-name {
			display: none;
		}
	}

	@media (max-width: 700px) {
		.essay-nav-shell {
			top: 10px;
			right: 12px;
		}
	}

	@media print {
		.essay-progress-rail,
		.essay-nav-shell {
			display: none;
		}
	}
</style>
