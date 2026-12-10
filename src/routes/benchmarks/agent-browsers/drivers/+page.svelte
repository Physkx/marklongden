<script lang="ts">
	import Desktop from '#lib/components/benchmarks/Desktop.svelte';
	import Extensions from '#lib/components/benchmarks/Extensions.svelte';
	import Stage3 from '#lib/components/benchmarks/Stage3.svelte';
	import Stage3b from '#lib/components/benchmarks/Stage3b.svelte';
	import TierLists from '#lib/components/benchmarks/TierLists.svelte';
</script>

<TierLists ids={['local-drivers', 'token-diet']} />
<Stage3 />
<Stage3b />
<Extensions />
<Desktop />
