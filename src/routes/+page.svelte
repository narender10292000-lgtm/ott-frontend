<script lang="ts">
	import { onMount } from 'svelte';
	import { toast } from 'svelte-sonner';
	import OttCard from '$lib/components/OttCard.svelte';
	import type { platform } from '$lib';
	import type { PageData } from './$types';
	export let data: PageData;
	let ottList = [
		{ name: 'Netflix', logo: '/netflix.png', tags: ['Thriller', 'Drama'] },
		{ name: 'Amazon Prime', logo: '/prime.png', tags: ['Action', 'Sci-Fi'] },
		{ name: 'JioHotstar', logo: '/jio-hotstar.png', tags: ['Sports', 'Reality'] },
		{ name: 'Sony LIV', logo: '/sonyliv.png', tags: ['Comedy', 'Crime'] },
		{ name: 'ZEE5', logo: '/zee5.png', tags: ['Romance', 'Horror'] },
		{ name: 'Apple TV+', logo: '/apple-tv.png', tags: ['Drama', 'Sci-Fi'] },
		{ name: 'Aha', logo: '/aha.png', tags: ['Telugu', 'Comedy'] }
	];
	let platforms: platform[] = data.platformsList ?? [];

	onMount(() => {
		if (data.loadError) {
			toast.error('Failed to load platforms. Please try again later.');
		}
	});
</script>

<main class="relative px-4 pb-6 sm:px-6 lg:px-12 lg:pb-10">
	<div class="mx-auto max-w-6xl">
		<section class="mb-6">
			<!-- headline -->
			<div class="space-y-3 mt-1">
				<p class="text-xl font-light italic text-white/40 sm:text-2xl lg:text-3xl">
					"Not sure what to watch?"
				</p>
				<h1
					class="bg-gradient-to-r from-[#f0b865] via-[#ffd080] to-[#c87d2a] bg-clip-text text-4xl font-extrabold leading-tight text-transparent sm:text-5xl lg:text-6xl"
				>
					We've got you covered.
				</h1>
			</div>

			<!-- amber accent line -->
			<div class="mt-5 h-px w-16 bg-gradient-to-r from-[#e8a145]/60 to-transparent"></div>

			<!-- stats -->
			<div class="mt-5 flex items-center gap-2">
				<div
					class="flex items-baseline gap-1.5 rounded-lg border border-[#1e1e2c] bg-[#111118] px-3 py-1.5"
				>
					<span class="text-sm font-bold text-white">{ottList.length}</span>
					<span class="text-[10px] uppercase tracking-wider text-[#3e3e56]">platforms</span>
				</div>
				<div
					class="flex items-center gap-2 rounded-lg border border-[#1e1e2c] bg-[#111118] px-3 py-1.5"
				>
					<span class="h-1.5 w-1.5 rounded-full bg-[#e8a145]"></span>
					<span class="text-[10px] uppercase tracking-wider text-[#3e3e56]">Updated daily</span>
				</div>
			</div>
		</section>

		<section class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
			{#each platforms as item}
				{@const x = item.logo_url || item.logo}
				<OttCard platform={item} />
			{:else}
				<p class="col-span-full text-center text-sm italic text-white/50">
					No platforms available.
				</p>
			{/each}
			{#each ottList as ott}
				<OttCard platform={ott} />
			{:else}
				<p class="col-span-full text-center text-sm italic text-white/50">
					No platforms available.
				</p>
			{/each}
		</section>
	</div>
</main>
