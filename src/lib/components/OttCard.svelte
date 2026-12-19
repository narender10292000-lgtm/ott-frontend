<script lang="ts">
	import { goto } from '$app/navigation';
	import { getLocalPlatformLogo, type platform as Platform } from '$lib';

	let { platform }: { platform: Platform } = $props();

	let logoFailed = $state(false);
	const localLogo = $derived(getLocalPlatformLogo(platform.name));
	const logoSrc = $derived(logoFailed || !platform.logo_url ? localLogo : platform.logo_url);

	const handleLogoError = () => {
		logoFailed = true;
	};
</script>

<button
	class="group relative aspect-square w-full overflow-hidden rounded-2xl border border-[#222232] bg-[#0e0e16] transition-all duration-300 hover:-translate-y-1 hover:border-[#e8a145]/40 hover:shadow-[0_20px_48px_rgba(0,0,0,0.6),inset_0_0_0_1px_rgba(232,161,69,0.12)]"
	onclick={() => goto(`/movies?ott=${encodeURIComponent(platform.name)}&id=${platform.id}`)}
>
	<!-- top edge highlight -->
	<div
		class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.20] to-transparent"
	></div>

	<!-- always-on faint glow, brightens on hover -->
	<div
		class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(232,161,69,0.15),transparent_65%)] opacity-80 transition-opacity duration-500 group-hover:opacity-100"
	></div>

	<!-- shimmer sweep on hover -->
	<div class="shimmer pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100"></div>

	<!-- logo -->
	<div
		class="absolute inset-0 flex items-center justify-center px-5 pb-6 pt-2 sm:px-8 sm:pb-10 sm:pt-4"
	>
		<img
			src={logoSrc}
			alt="{platform.name} logo"
			onerror={handleLogoError}
			loading="lazy"
			decoding="async"
			class="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
		/>
	</div>

	<!-- tags -->
	<div class="absolute bottom-0 right-0 p-3">
		<div class="flex flex-wrap gap-1.5">
			{#each platform.tags as tag}
				<span
					class="rounded-full bg-white/[0.08] px-1.5 py-[2px] text-[8px] font-semibold uppercase tracking-[0.08em] text-white/55 backdrop-blur-sm sm:px-2.5 sm:py-[3px] sm:text-[12px] sm:tracking-[0.1em]"
				>
					{tag.name}
				</span>
			{/each}
		</div>
	</div>
</button>

<style>
	.shimmer::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			108deg,
			transparent 38%,
			rgba(255, 255, 255, 0.05) 50%,
			transparent 62%
		);
		transform: translateX(-100%);
		animation: shimmer-sweep 0.65s ease forwards;
	}

	@keyframes shimmer-sweep {
		to {
			transform: translateX(150%);
		}
	}
</style>
