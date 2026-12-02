<script lang="ts">
	import { getBarcode } from '$lib';

	// A decorative barcode generated from an id, so each ticket has its own.
	let {
		seed,
		bars = 28,
		height = 22,
		class: classes = ''
	}: { seed: string; bars?: number; height?: number; class?: string } = $props();

	const lines = $derived(getBarcode(seed, bars));
</script>

<span class="flex items-end {classes}" aria-hidden="true">
	{#each lines as line, index (index)}
		<i
			class="block bg-current"
			style="width: {line.width}px; height: {height}px; margin-right: {line.gap}px"
		></i>
	{/each}
</span>
