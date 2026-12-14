<script lang="ts">
	import Security from '#lib/components/benchmarks/Security.svelte';
	import TierLists from '#lib/components/benchmarks/TierLists.svelte';
</script>

<TierLists ids={['privacy', 'security', 'stealth-privacy']} switcher="Tier lists" />
<Security />
