<script lang="ts">
	import { getPlatformTheme, type platform as Platform } from '$lib';
	import PlatformLogo from './PlatformLogo.svelte';

	let { platform, index = 0 }: { platform: Platform; index?: number } = $props();

	const theme = $derived(getPlatformTheme(platform.name));
	const href = $derived(`/movies?ott=${encodeURIComponent(platform.name)}&id=${platform.id}`);
</script>

<a
	{href}
	class="tile group relative flex aspect-square flex-col justify-between overflow-hidden rounded-panel border border-line/[0.07] bg-surface p-4 shadow-card transition duration-500 ease-out hover:-translate-y-1 hover:border-[color:var(--brand-line)] sm:aspect-[5/4] sm:p-5"
	style="--brand: {theme.color}; --delay: {index * 60}ms"
	aria-label="Browse movies on {platform.name}"
>
	<!-- brand light -->
	<div
		class="brand-glow pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-500 group-hover:opacity-100"
	></div>
	<div class="grain pointer-events-none absolute inset-0 opacity-20"></div>

	<div class="relative flex items-start justify-between gap-3">
		<div class="flex h-12 max-w-[78%] items-center sm:h-14">
			<PlatformLogo
				name={platform.name}
				logoUrl={platform.logo_url}
				class="h-full w-auto max-w-full drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
			/>
		</div>
		<span
			class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line/10 bg-canvas/40 text-ink-muted backdrop-blur transition duration-500 ease-out group-hover:rotate-[-45deg] group-hover:border-transparent group-hover:bg-ink group-hover:text-canvas"
			aria-hidden="true"
		>
			<svg
				class="h-3.5 w-3.5"
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
			>
				<path d="M3 8h10M9 4l4 4-4 4" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</span>
	</div>

	<div class="relative">
		<h3 class="text-base font-semibold tracking-tight text-ink sm:text-lg">{platform.name}</h3>
		{#if platform.tags?.length}
			<p class="mt-1 truncate text-xs capitalize text-ink-muted">
				{platform.tags.map((tag) => tag.name).join(' · ')}
			</p>
		{/if}
	</div>
</a>

<style>
	.tile {
		--brand-line: color-mix(in srgb, var(--brand) 45%, transparent);
		animation: tile-in 700ms var(--ease-out) both;
		animation-delay: var(--delay);
	}

	.brand-glow {
		background:
			radial-gradient(
				110% 90% at 100% 0%,
				color-mix(in srgb, var(--brand) 38%, transparent),
				transparent 60%
			),
			linear-gradient(to top, color-mix(in srgb, var(--brand) 10%, transparent), transparent 55%);
	}

	@keyframes tile-in {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
	}
</style>
