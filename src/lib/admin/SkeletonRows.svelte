<script lang="ts">
	// Shimmering placeholder rows while a list loads.
	let { rows = 6, thumb = true }: { rows?: number; thumb?: boolean } = $props();
</script>

<ul class="divide-y divide-[var(--a-line)]" aria-label="Loading" aria-busy="true">
	{#each Array.from({ length: rows }) as _, index (index)}
		<li class="flex items-center gap-4 px-5 py-4">
			{#if thumb}<span class="a-skel h-14 w-10 rounded-lg"></span>{/if}
			<div class="flex flex-1 flex-col gap-2">
				<span class="a-skel h-4 rounded-full" style="width: {40 + ((index * 17) % 35)}%"></span>
				<span class="a-skel h-3 w-1/4 rounded-full"></span>
			</div>
			<span class="a-skel h-8 w-20 rounded-full"></span>
		</li>
	{/each}
</ul>
