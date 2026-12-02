<script lang="ts">
	import { page } from '$app/stores';

	$: ott = $page.url.searchParams.get('ott');
	$: isHome = $page.url.pathname === '/';
</script>

<header
	class="sticky top-0 z-40 border-b border-line/[0.06] bg-canvas/70 px-5 backdrop-blur-xl backdrop-saturate-150 sm:px-8 lg:px-12"
>
	<div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4">
		<a
			href="/"
			class="flex shrink-0 items-center gap-2 rounded-control"
			aria-label="FilmyFlicks home"
		>
			<img src="/logo.png" alt="FilmyFlicks" class="h-8 w-auto object-contain sm:h-9" />
		</a>

		<nav class="flex min-w-0 items-center gap-2 text-sm" aria-label="Breadcrumb">
			{#if !isHome}
				<a
					href="/"
					class="hidden rounded-full px-3 py-1.5 text-ink-muted transition-colors hover:bg-line/[0.06] hover:text-ink sm:inline-flex"
				>
					Platforms
				</a>
				{#if ott}
					<span class="hidden text-ink-faint sm:inline" aria-hidden="true">/</span>
					<span
						class="truncate rounded-full border border-line/10 bg-line/[0.04] px-3 py-1.5 font-medium text-ink"
						aria-current="page"
					>
						{ott}
					</span>
				{/if}
			{:else}
				<span class="eyebrow hidden sm:inline">Movie guide</span>
			{/if}
		</nav>
	</div>
</header>
