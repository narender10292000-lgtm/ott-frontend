<script lang="ts">
	import { getBarcode } from '$lib';

	// A decorative barcode generated from an id, so each ticket has its own.
	let {
		seed,
		bars = 28,
		height = 22,
		vertical = false,
		class: classes = ''
	}: {
		seed: string;
		bars?: number;
		height?: number;
		vertical?: boolean;
		class?: string;
	} = $props();

	const lines = $derived(getBarcode(seed, bars));
</script>

<!-- vertical: the same bars turned sideways, for the edge of a stub -->
<span class="flex {vertical ? 'flex-col' : 'items-end'} {classes}" aria-hidden="true">
	{#each lines as line, index (index)}
		<i
			class="block bg-current"
			style={vertical
				? `height: ${line.width}px; width: ${height}px; margin-bottom: ${line.gap}px`
				: `width: ${line.width}px; height: ${height}px; margin-right: ${line.gap}px`}
		></i>
	{/each}
</span>
