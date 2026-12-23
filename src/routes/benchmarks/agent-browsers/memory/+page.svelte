<script lang="ts">
	import Memory from '#lib/components/benchmarks/Memory.svelte';
	import TierLists from '#lib/components/benchmarks/TierLists.svelte';
</script>

<span id="panel-browsers" class="panel-anchor"></span>
<TierLists ids={['memory']} />
<Memory />
