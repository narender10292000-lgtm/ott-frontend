<script lang="ts">
	// A small spinning ring for buttons and loading states.
	let { size = 16 }: { size?: number } = $props();
</script>

<span
	class="inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent"
	style="width: {size}px; height: {size}px"
	role="status"
	aria-label="Loading"
></span>
