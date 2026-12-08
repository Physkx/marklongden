<script lang="ts">
	import { labels } from './labels.js';

	type Props = {
		label: string;
		reason?: string;
		note?: number;
		anchorPrefix?: string;
	};

	let { label, reason, note, anchorPrefix = 'reason' }: Props = $props();
</script>

<span class="chip" title={reason}
	>{label}{#if note !== undefined}<sup><a href="#{`${anchorPrefix}-${note}`}" aria-label="{labels.chips.reasonLink} {note}">*{note}</a></sup>{:else if reason}<sup>*</sup>{/if}</span
>

<style>
	.chip {
		display: inline-flex;
		align-items: baseline;
		gap: 0.3rem;
		padding: 0.05rem 0.45rem;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		background: var(--surface-2);
		font-family: var(--mono);
		font-size: 0.7rem;
		letter-spacing: 0.02em;
		color: var(--fg-muted);
		white-space: nowrap;
		cursor: default;
	}

	sup {
		font-size: 0.62rem;
		line-height: 0;
	}

	sup a {
		color: var(--accent);
		text-decoration: none;
	}

	sup a:hover,
	sup a:focus-visible {
		color: var(--accent-strong);
		text-decoration: underline;
	}
</style>
