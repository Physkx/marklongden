<script lang="ts">
	import Candidates from '#lib/components/benchmarks/Candidates.svelte';
	import Method from '#lib/components/benchmarks/Method.svelte';
	import PlainSection from '#lib/components/benchmarks/PlainSection.svelte';
	import Stage0 from '#lib/components/benchmarks/Stage0.svelte';
	import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
</script>

<Method />
<Stage0 />
<Candidates />
<PlainSection id="next" heading={copy.next.heading}>
	<p>{copy.next.body}</p>
</PlainSection>
