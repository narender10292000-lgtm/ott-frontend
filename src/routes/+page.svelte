<script lang="ts">
	import { onMount } from 'svelte';
	import { toast } from 'svelte-sonner';
	import OttCard from '$lib/components/OttCard.svelte';
	import type { platform } from '$lib';
	import type { PageData } from './$types';
	export let data: PageData;
	let platforms: platform[] = data.platformsList ?? [];

	// Three tickets fanned out in the hero, the front one on paper.
	$: fan = platforms.slice(0, 3);

	onMount(() => {
		if (data.loadError) {
			toast.error('Failed to load platforms. Please try again later.');
		}
	});
</script>

<svelte:head>
	<title>FilmyFlicks · Pick your screen</title>
</svelte:head>

<main class="pb-20">
	<section
		class="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[1fr_32rem] lg:px-12 lg:pb-20 lg:pt-20"
	>
		<div class="rise">
			<p class="ticket-label text-ink-faint">★ ★ ★ &nbsp;A movie guide for streaming</p>
			<h1 class="mt-6 font-display text-hero font-extrabold">Pick your<br />screen.</h1>
			<p class="mt-6 max-w-md text-[1.0625rem] leading-relaxed text-ink-muted sm:text-lg">
				Every streaming platform is a screen. Grab a ticket to see what's showing, read the story,
				and watch the trailer, right here.
			</p>
		</div>

		{#if fan.length}
			<!-- fanned tickets: below the headline on phones and tablets, beside it on desktop -->
			<div
				class="relative mx-auto h-[15.5rem] w-[21rem] max-w-full sm:h-[17rem] sm:w-[27rem] lg:mx-0 lg:h-[22rem] lg:w-auto"
				inert
				aria-hidden="true"
			>
				{#each fan as item, index (item.id)}
					<div
						class="fan absolute w-[18rem] sm:w-[24rem] lg:w-[25rem]"
						style="--i: {index}; --r: {[-9, -3, 4][index]}deg; --d: {index * 120}ms"
					>
						<OttCard platform={item} {index} featured={index === fan.length - 1} still />
					</div>
				{/each}
			</div>
		{/if}
	</section>

	<section class="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12" aria-labelledby="screens-heading">
		<div class="flex items-end justify-between gap-4 border-t border-line pb-5 pt-7">
			<h2 id="screens-heading" class="font-display text-title font-extrabold">All screens</h2>
			<p class="ticket-label text-ink-faint">
				{String(platforms.length).padStart(2, '0')} screens
			</p>
		</div>

		<div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
			{#each platforms as item, index (item.id)}
				<div class="print" style="--d: {index * 60}ms">
					<OttCard platform={item} {index} />
				</div>
			{:else}
				<div class="col-span-full flex flex-col items-center py-20 text-center">
					<span class="stamp rotate-[-8deg] border-[3px] px-5 py-2 text-[1.75rem] text-ink"
						>Sold out</span
					>
					<p class="mt-8 font-display text-title font-extrabold">No screens open right now</p>
					<p class="mt-2 text-ink-muted">We couldn't load the platforms. Try again in a moment.</p>
				</div>
			{/each}
		</div>
	</section>
</main>

<style>
	.rise {
		animation: rise 800ms var(--ease-out) both;
	}
	.fan {
		left: calc(var(--i) * 1.5rem);
		top: calc(var(--i) * 1.75rem + 0.75rem);
		transform: rotate(var(--r));
		animation: deal 900ms var(--ease-out) both;
		animation-delay: var(--d);
	}
	@media (min-width: 1024px) {
		.fan {
			left: calc(var(--i) * 3rem);
			top: calc(var(--i) * 2.25rem);
		}
	}
	.print {
		animation: rise 650ms var(--ease-out) both;
		animation-delay: var(--d);
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
	}
	@keyframes deal {
		from {
			opacity: 0;
			transform: translate(-40px, 30px) rotate(-20deg);
		}
	}
</style>
