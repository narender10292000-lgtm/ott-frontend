<script lang="ts">
	// Small line icons for the admin (24px grid, drawn with the current text color).
	type Name =
		| 'film'
		| 'tv'
		| 'tag'
		| 'plus'
		| 'pencil'
		| 'trash'
		| 'merge'
		| 'search'
		| 'logout'
		| 'external'
		| 'check'
		| 'x'
		| 'up'
		| 'down'
		| 'image'
		| 'play'
		| 'save'
		| 'arrow-left'
		| 'sparkle';

	let {
		name,
		size = 18,
		class: classes = ''
	}: { name: Name; size?: number; class?: string } = $props();
</script>

<svg
	viewBox="0 0 24 24"
	width={size}
	height={size}
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	class="shrink-0 {classes}"
	aria-hidden="true"
>
	{#if name === 'film'}
		<rect x="3" y="3" width="18" height="18" rx="3" /><path
			d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4"
		/>
	{:else if name === 'tv'}
		<rect x="2" y="6" width="20" height="13" rx="3" /><path d="M8 2l4 4 4-4" />
	{:else if name === 'tag'}
		<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z" /><circle cx="8" cy="8" r="1.5" />
	{:else if name === 'plus'}
		<path d="M12 5v14M5 12h14" />
	{:else if name === 'pencil'}
		<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
	{:else if name === 'trash'}
		<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
	{:else if name === 'merge'}
		<path d="M6 3v6a6 6 0 0 0 6 6h6M18 15l-3-3M18 15l-3 3M6 21v-3" />
	{:else if name === 'search'}
		<circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
	{:else if name === 'logout'}
		<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" />
	{:else if name === 'external'}
		<path d="M14 4h6v6M20 4 10 14M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
	{:else if name === 'check'}
		<path d="m5 12 5 5L20 7" />
	{:else if name === 'x'}
		<path d="M6 6l12 12M18 6 6 18" />
	{:else if name === 'up'}
		<path d="M12 19V5M5 12l7-7 7 7" />
	{:else if name === 'down'}
		<path d="M12 5v14M19 12l-7 7-7-7" />
	{:else if name === 'image'}
		<rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path
			d="m21 16-5-5-9 9"
		/>
	{:else if name === 'play'}
		<path d="M7 4v16l13-8Z" fill="currentColor" />
	{:else if name === 'save'}
		<path d="m5 12 5 5L20 7" />
	{:else if name === 'arrow-left'}
		<path d="M19 12H5M11 18l-6-6 6-6" />
	{:else if name === 'sparkle'}
		<path
			d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"
		/>
	{/if}
</svg>
