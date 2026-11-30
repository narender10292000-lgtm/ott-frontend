<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import Icon from './Icon.svelte';

	const ottNames: Record<string, string> = {
		netflix: 'Netflix',
		prime: 'Prime Video',
		'jio-hotstar': 'JioHotstar',
		'disney-hotstar': 'Hotstar',
		sonyliv: 'Sony LIV',
		zee5: 'ZEE5',
		'apple-tv': 'Apple TV+',
		aha: 'Aha'
	};

	$: ott = $page.url.searchParams.get('ott');
	$: ottLabel = ott ? (ottNames[ott] ?? ott) : null;
</script>

<header
	class="fixed left-0 right-0 top-0 z-50 border-b border-white/[0.06] bg-[#0b0b10]/30 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-12"
>
	<div class="mx-auto flex items-center justify-between">
		<button
			class="flex items-center gap-3"
			onclick={() => {
				goto('/');
			}}
		>
			<img src="/logo.png" alt="logo" class="h-8 md:h-10 w-auto cursor-pointer object-contain" />
		</button>

		{#if ott && ottLabel}
			<div class="flex items-center gap-2">
				<!-- <img src="/{ott}.png" alt={ottLabel} class="h-5 w-5 object-contain opacity-70" /> -->
				<span class="text-[11px] capitalize font-medium text-white/40">{ottLabel}</span>
			</div>
		{:else}
			<button type="button" aria-label="Menu" class="flex items-center justify-center">
				<img src="/images/hamburger.svg" alt="menu" class="h-5 w-5 opacity-70" />
			</button>
		{/if}
	</div>
</header>
