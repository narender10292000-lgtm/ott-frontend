<script lang="ts">
	import { getLocalPlatformLogo, getPlatformTheme } from '$lib';

	// A platform's logo: the API's logo_url, then the copy in /static, then the name as text.
	let {
		name,
		logoUrl = null,
		class: classes = ''
	}: { name: string; logoUrl?: string | null; class?: string } = $props();

	let failedSources: string[] = $state([]);

	const theme = $derived(getPlatformTheme(name));
	const source = $derived(
		[logoUrl, getLocalPlatformLogo(name)].find(
			(src): src is string => Boolean(src) && !failedSources.includes(src as string)
		)
	);
</script>

{#if source}
	<img
		src={source}
		alt="{name} logo"
		onerror={() => (failedSources = [...failedSources, source])}
		loading="lazy"
		decoding="async"
		class="object-contain {theme.monoLogo ? 'brightness-0 invert' : ''} {classes}"
	/>
{:else}
	<span class="font-display text-2xl leading-none text-ink {classes}">{name}</span>
{/if}
