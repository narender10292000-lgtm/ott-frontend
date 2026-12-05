<script lang="ts">
	import { goto } from '$app/navigation';
	import type { platform as Platform } from '$lib';
	import { spotlight } from '$lib/actions/spotlight';
	import Barcode from './Barcode.svelte';
	import PlatformLogo from './PlatformLogo.svelte';

	// A platform as an "admit one" ticket. Dark at rest; lifts and turns to paper when lit
	// (hovered, or crossing the middle of the screen on touch devices). Clicking tears the stub
	// off, then opens the platform. `featured` keeps it lit, `static` turns off the spotlight.
	let {
		platform,
		index = 0,
		featured = false,
		still = false
	}: { platform: Platform; index?: number; featured?: boolean; still?: boolean } = $props();

	let isTorn = $state(false);
	const href = $derived(`/movies?ott=${encodeURIComponent(platform.name)}&id=${platform.id}`);
	const screen = $derived(String(index + 1).padStart(2, '0'));

	const open = (event: MouseEvent) => {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
		event.preventDefault();
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		isTorn = true;
		setTimeout(() => goto(href), reduceMotion ? 0 : 320);
	};
</script>

<a
	{href}
	onclick={open}
	use:spotlight={!still}
	class="ticket group h-44 transition duration-500 ease-out active:scale-[0.98] lit:-translate-y-2 lit:rotate-[-1.2deg] lit:bg-paper lit:text-on-paper lit:shadow-lift sm:h-48"
	class:is-lit={featured}
	class:is-torn={isTorn}
	aria-label="Browse movies on {platform.name}"
>
	<div
		class="ticket-stub stub w-[6.5rem] items-center py-4 transition-transform duration-300 ease-out group-lit:border-paper-line sm:w-32"
	>
		<PlatformLogo
			name={platform.name}
			logoUrl={platform.logo_url}
			class="h-[3.75rem] w-[3.75rem] sm:h-[4.5rem] sm:w-[4.5rem]"
		/>
		<span class="ticket-label text-ink-faint group-lit:text-paper-muted">Scr {screen}</span>
	</div>

	<div class="flex min-w-0 flex-1 flex-col px-5 py-4">
		<p class="ticket-label truncate text-ink-faint group-lit:text-paper-muted">
			Admit one · streaming
		</p>
		<h3 class="mt-2 line-clamp-2 font-display text-title font-extrabold">{platform.name}</h3>
		{#if platform.tags?.length}
			<div class="mt-3 flex flex-wrap gap-1.5">
				{#each platform.tags as tag (tag.id)}
					<span class="stamp">{tag.name}</span>
				{/each}
			</div>
		{/if}
		<div class="mt-auto flex items-end justify-between gap-3">
			<span class="whitespace-nowrap text-small font-semibold">
				<span class="group-lit:hidden">Browse →</span>
				<span class="hidden group-lit:inline">Enter →</span>
			</span>
			<Barcode seed={platform.id} bars={24} class="opacity-40 group-lit:opacity-90" />
		</div>
	</div>
</a>

<style>
	.is-torn .stub {
		transform: translate(-14px, 10px) rotate(-14deg);
		opacity: 0;
		transition:
			transform 320ms var(--ease-out),
			opacity 320ms ease;
	}
</style>
