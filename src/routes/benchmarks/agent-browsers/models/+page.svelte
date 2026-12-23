<script lang="ts">
	import Stage2a from '#lib/components/benchmarks/Stage2a.svelte';
	import Stage2b from '#lib/components/benchmarks/Stage2b.svelte';
	import Stage4b from '#lib/components/benchmarks/Stage4b.svelte';
	import TierLists from '#lib/components/benchmarks/TierLists.svelte';
</script>

<TierLists ids={['models']} />
<Stage2b />
<Stage4b />
<Stage2a />
