<script lang="ts">
	import type { Figure } from './opening-figure.js';

	let { figure }: { figure: Extract<Figure, { kind: 'method' }> } = $props();
</script>

<svg viewBox="0 0 520 156" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
	<g stroke="var(--border-strong)">
		{#each Array(9) as _, i (i)}
			<path d="M0 {i * 17 + 10}h520" stroke-dasharray="1 12" />
		{/each}
	</g>
	<g fill="var(--bg)">
		<rect x="27" y="17" width="166" height="112" rx="6" />
		<path d="M28 38h164m-84 91v14m-31 0h63" />
		<rect x="346" y="9" width="150" height="100" rx="5" stroke="var(--accent-soft)" />
		<rect x="334" y="21" width="150" height="100" rx="5" stroke="var(--accent)" />
		<rect x="322" y="33" width="150" height="100" rx="5" />
		<path d="M322 55h150M392 55v78" />
	</g>
	<g stroke="var(--accent)" stroke-linecap="round" stroke-width="3">
		<path d="M43 28h1m8 0h1m8 0h1M337 44h1m8 0h1m8 0h1" />
		<path d="m49 57 10 8-10 8m18 0h14M49 92h77m-77 13h44m11 0h49" />
		<path d="M337 71h39m-39 13h26m-26 13h35" />
	</g>
	<g stroke="var(--accent)">
		<path d="M195 65h125m0 30H195" stroke-dasharray="5 5" />
		<path d="m308 59 10 6-10 6m-100 18-10 6 10 6" />
		<circle cx="432" cy="94" r="23" />
		<ellipse cx="432" cy="94" rx="10" ry="23" />
		<path d="M409 94h46m-42 12h38m-38-24h38" />
	</g>
</svg>
<div class="hosts">
	<div>Driver<span>Ubuntu 24.04</span></div>
	<div>Browser<span>{figure.os}</span><span>{figure.host}</span></div>
</div>
<dl>
	{#each figure.counts as count (count.label)}
		<div><dt>{count.label}</dt><dd>{count.value}</dd></div>
	{/each}
</dl>

<style>
	svg {
		width: 100%;
		color: var(--fg);
	}

	.hosts {
		display: grid;
		grid-template-columns: 44% 44%;
		justify-content: space-between;
		text-align: center;
		font: 600 1.25rem/1.2 var(--display);
		color: var(--fg-strong);
	}

	span, dt {
		display: block;
		font: 0.75rem/1.5 var(--mono);
		color: var(--fg-muted);
	}

	dl {
		margin-top: 1rem;
		padding-top: 0.8rem;
		border-top: 1px solid var(--border);
		display: flex;
		justify-content: space-around;
		text-align: center;
	}

	dl div {
		display: flex;
		flex-direction: column-reverse;
	}

	dd {
		font: 600 1.8rem/1.1 var(--display);
		color: var(--accent-strong);
	}
</style>
