<script lang="ts">
	import { getLocalPlatformLogo, hasDarkLogo } from '$lib';

	// A platform's logo on a dark square tile: the API's logo_url, then the copy in /static,
	// then the platform's initials.
	let {
		name,
		logoUrl = null,
		class: classes = 'h-12 w-12'
	}: { name: string; logoUrl?: string | null; class?: string } = $props();

	let failedSources: string[] = $state([]);

	const source = $derived(
		[logoUrl, getLocalPlatformLogo(name)].find(
			(src): src is string => Boolean(src) && !failedSources.includes(src as string)
		)
	);
</script>

<span
	class="flex shrink-0 items-center justify-center overflow-hidden rounded-[24%] border border-ticket-line bg-canvas {classes}"
>
	{#if source}
		<img
			src={source}
			alt="{name} logo"
			onerror={() => (failedSources = [...failedSources, source])}
			loading="lazy"
			decoding="async"
			class="object-contain {hasDarkLogo(name)
				? 'h-[80%] w-[82%] brightness-0 invert'
				: 'h-[68%] w-[68%]'}"
		/>
	{:else}
		<span class="font-display text-small font-bold text-ink">{name.slice(0, 2)}</span>
	{/if}
</span>
