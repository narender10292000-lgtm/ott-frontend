<script lang="ts">
	import { page } from '$app/stores';

	$: ott = $page.url.searchParams.get('ott');
	$: isHome = $page.url.pathname === '/';
</script>

<header class="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-xl">
	<div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
		<a href="/" class="flex items-center gap-2.5" aria-label="WatzOn home">
			<img src="/brand/watzon-icon-sm.png" alt="" class="h-9 w-auto" width="38" height="36" />
			<span class="wordmark font-display text-[1.35rem] font-extrabold tracking-[-0.03em]"
				>WatzOn</span
			>
		</a>

		{#if isHome}
			<p
				class="hidden font-mono text-label font-semibold uppercase tracking-[0.12em] text-ink-muted sm:block"
			>
				Box office open
			</p>
		{:else}
			<nav class="flex min-w-0 items-center gap-3 text-small" aria-label="Breadcrumb">
				<a href="/" class="text-ink-muted transition-colors hover:text-ink">← All screens</a>
				{#if ott}
					<span class="hidden text-ink-faint sm:inline" aria-hidden="true">/</span>
					<span class="hidden truncate font-semibold sm:inline" aria-current="page">{ott}</span>
				{/if}
			</nav>
		{/if}
	</div>
</header>
