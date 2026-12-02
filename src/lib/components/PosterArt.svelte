<script lang="ts">
	import { getTitleHue, getTitleInitials } from '$lib';

	// A generated poster for movies whose image is missing or fails to load. Colors come
	// from the title, so each movie keeps the same look everywhere it appears.
	let {
		title,
		year = '',
		variant = 'poster'
	}: { title: string; year?: string; variant?: 'poster' | 'backdrop' } = $props();

	const hue = $derived(getTitleHue(title));
	const initials = $derived(getTitleInitials(title));
</script>

<div
	class="poster-art relative h-full w-full overflow-hidden"
	style="--hue: {hue}"
	aria-hidden="true"
>
	<div class="grain pointer-events-none absolute inset-0 opacity-40"></div>

	<span
		class="absolute select-none font-display italic leading-none text-white/[0.09] {variant ===
		'poster'
			? '-right-[6%] top-[4%] text-[9rem] sm:text-[10rem]'
			: '-right-[2%] -top-[10%] text-[16rem] sm:text-[20rem]'}"
	>
		{initials}
	</span>

	{#if variant === 'poster'}
		<div class="absolute inset-x-0 bottom-0 p-3 sm:p-4">
			<div class="mb-2 h-px w-6 bg-white/40"></div>
			<p class="line-clamp-3 font-display text-[1.35rem] leading-[1.05] text-white sm:text-2xl">
				{title}
			</p>
			{#if year}
				<p class="mt-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-white/55">
					{year}
				</p>
			{/if}
		</div>
	{/if}

	<div class="pointer-events-none absolute inset-[6px] rounded-[10px] border border-white/10"></div>
</div>

<style>
	.poster-art {
		background:
			radial-gradient(120% 80% at 15% 0%, hsl(var(--hue) 75% 55% / 0.75), transparent 60%),
			radial-gradient(
				90% 70% at 100% 100%,
				hsl(calc(var(--hue) + 50) 80% 45% / 0.6),
				transparent 65%
			),
			linear-gradient(165deg, hsl(var(--hue) 45% 18%), hsl(calc(var(--hue) + 30) 50% 7%));
	}
</style>
