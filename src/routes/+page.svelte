<script lang="ts">
	import { onMount } from 'svelte';
	import { toast } from 'svelte-sonner';
	import OttCard from '$lib/components/OttCard.svelte';
	import type { platform } from '$lib';
	import type { PageData } from './$types';
	export let data: PageData;
	let platforms: platform[] = data.platformsList ?? [];

	onMount(() => {
		if (data.loadError) {
			toast.error('Failed to load platforms. Please try again later.');
		}
	});
</script>

<svelte:head>
	<title>FilmyFlicks · What to watch on your streaming platforms</title>
</svelte:head>

<main class="px-5 pb-16 sm:px-8 lg:px-12">
	<div class="mx-auto max-w-7xl">
		<!-- hero -->
		<section class="hero pb-10 pt-12 sm:pb-14 sm:pt-20 lg:pt-24">
			<p class="chip border-accent/25 bg-accent/[0.07] text-accent">
				<span class="relative flex h-1.5 w-1.5">
					<span class="absolute inset-0 animate-ping rounded-full bg-accent/70"></span>
					<span class="relative h-1.5 w-1.5 rounded-full bg-accent"></span>
				</span>
				Your movie guide across {platforms.length || 'every'} streaming platforms
			</p>

			<h1
				class="mt-6 max-w-4xl font-display text-[3.25rem] leading-[0.95] tracking-[-0.01em] text-ink sm:text-7xl lg:text-[6.5rem]"
			>
				Not sure what to watch?
				<span
					class="block bg-gradient-to-r from-accent to-accent-strong bg-clip-text italic text-transparent"
				>
					We've got you covered.
				</span>
			</h1>

			<p class="mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
				Pick a platform to see what's streaming there. Open any movie for the story, the cast, and
				its trailer, right here.
			</p>
		</section>

		<!-- platforms -->
		<section aria-labelledby="platforms-heading">
			<div class="mb-5 flex items-end justify-between gap-4 border-t border-line/[0.07] pt-6">
				<div>
					<p class="eyebrow">Step one</p>
					<h2 id="platforms-heading" class="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
						Choose a platform
					</h2>
				</div>
				<p class="text-sm tabular-nums text-ink-faint">
					{String(platforms.length).padStart(2, '0')} platforms
				</p>
			</div>

			<div class="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
				{#each platforms as item, index (item.id)}
					<OttCard platform={item} {index} />
				{:else}
					<div
						class="col-span-full rounded-panel border border-dashed border-line/10 px-6 py-16 text-center"
					>
						<p class="font-display text-3xl italic text-ink">No platforms yet</p>
						<p class="mt-2 text-sm text-ink-muted">
							We couldn't find any streaming platforms. Try again in a moment.
						</p>
					</div>
				{/each}
				{#if platforms.length}
					<div
						class="flex aspect-square flex-col items-center justify-center gap-2 rounded-panel border border-dashed border-line/10 p-4 text-center sm:aspect-[5/4]"
					>
						<span
							class="flex h-9 w-9 items-center justify-center rounded-full border border-line/10 text-lg text-ink-faint"
							aria-hidden="true">+</span
						>
						<p class="text-sm font-medium text-ink-muted">More platforms soon</p>
					</div>
				{/if}
			</div>
		</section>
	</div>
</main>

<style>
	.hero > :global(*) {
		animation: rise 900ms var(--ease-out) both;
	}
	.hero > :global(:nth-child(2)) {
		animation-delay: 80ms;
	}
	.hero > :global(:nth-child(3)) {
		animation-delay: 160ms;
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
	}
</style>
