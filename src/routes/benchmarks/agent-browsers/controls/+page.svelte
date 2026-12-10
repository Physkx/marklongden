<script lang="ts">
	import Candidates from '#lib/components/benchmarks/Candidates.svelte';
	import Method from '#lib/components/benchmarks/Method.svelte';
	import Stage0 from '#lib/components/benchmarks/Stage0.svelte';
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
</script>

<Method />
<Stage0 />
<Candidates />
<section class="closing" id="next" aria-labelledby="next-heading">
	<h2 id="next-heading">{copy.next.heading}</h2>
	<p>{copy.next.body}</p>
</section>

<style>
	.closing {
		padding-top: 4.5rem;
		scroll-margin-top: 1rem;
	}

	.closing h2 {
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--border);
	}

	.closing p {
		margin-top: 1.25rem;
	}
</style>
