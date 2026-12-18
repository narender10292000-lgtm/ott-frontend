<script lang="ts">
	import type { movie } from '$lib';
	import MovieCard from '$lib/components/MovieCard.svelte';
	import MovieDetailPopup from '$lib/components/MovieDetailPopup.svelte';

	// Rendered inside the admin's phone-sized preview frame. The editor sends the movie as you type.
	let mode = $state<'card' | 'popup'>('card');
	let item = $state<movie | null>(null);
	let ott = $state<string | null>(null);
	let logoUrl = $state<string | null>(null);

	const onmessage = (event: MessageEvent) => {
		if (event.origin !== location.origin || event.data?.type !== 'filmyflicks-preview') return;
		mode = event.data.mode;
		item = event.data.movie;
		ott = event.data.ott;
		logoUrl = event.data.logoUrl;
	};

	// Tell the editor this frame is ready, so it sends the movie (a message sent earlier would be lost).
	$effect(() => {
		window.parent?.postMessage({ type: 'filmyflicks-preview-ready' }, location.origin);
	});
</script>

<!-- a preview never leaves the admin: links inside it do nothing -->
<svelte:window
	{onmessage}
	onclickcapture={(event) => {
		if ((event.target as HTMLElement).closest('a')) {
			event.preventDefault();
			event.stopPropagation();
		}
	}}
/>
<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<div class="min-h-screen bg-canvas p-3 text-ink">
	{#if item && mode === 'card'}
		<MovieCard movie={item} index={0} />
	{:else if item}
		<MovieDetailPopup movie={item} {ott} {logoUrl} preview onclose={() => {}} />
	{/if}
</div>
