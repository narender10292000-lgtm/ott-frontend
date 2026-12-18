<script lang="ts">
	import '$lib/admin/admin.css';
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { adminApi } from '$lib/admin/api';
	import { getToken } from '$lib/admin/session';

	let { children } = $props();

	// Sign-in and the preview frame have their own plain pages; everything else gets the sidebar.
	const bare = $derived(['/admin/login', '/admin/preview'].includes($page.url.pathname));
	let ready = $state(false);

	const nav = [
		{ href: '/admin/movies', label: 'Movies', icon: '🎬' },
		{ href: '/admin/platforms', label: 'Platforms', icon: '📺' },
		{ href: '/admin/tags', label: 'Tags', icon: '#' }
	];

	$effect(() => {
		if (bare) {
			ready = true;
			return;
		}
		if (!getToken()) {
			const next = encodeURIComponent($page.url.pathname + $page.url.search);
			goto(`/admin/login?next=${next}`, { replaceState: true });
			return;
		}
		ready = true;
	});

	const signOut = () => {
		adminApi.signOut();
		goto('/admin/login');
	};
</script>

<svelte:head>
	<meta name="robots" content="noindex, nofollow" />
	<title>Admin · FilmyFlicks</title>
</svelte:head>

<div class="admin">
	{#if bare}
		{@render children()}
	{:else if ready}
		<div class="flex min-h-screen">
			<aside
				class="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-1 border-r border-[var(--a-line)] bg-white px-4 py-6 md:flex"
			>
				<a href="/admin/movies" class="mb-6 flex items-center gap-2 px-2">
					<span class="font-display text-xl font-extrabold tracking-[-0.03em]">FilmyFlicks</span>
					<span class="a-chip !px-2 !py-0.5 !text-[11px]">admin</span>
				</a>
				{#each nav as item (item.href)}
					{@const active = $page.url.pathname.startsWith(item.href)}
					<a
						href={item.href}
						class="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold transition-colors {active
							? 'bg-[var(--a-ink)] text-white'
							: 'text-[var(--a-muted)] hover:bg-[var(--a-soft)] hover:text-[var(--a-ink)]'}"
					>
						<span class="w-5 text-center" aria-hidden="true">{item.icon}</span>
						{item.label}
					</a>
				{/each}
				<div class="mt-auto flex flex-col gap-1">
					<a
						href="/"
						class="rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--a-muted)] hover:bg-[var(--a-soft)]"
						>↗ View site</a
					>
					<button
						type="button"
						class="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[var(--a-muted)] hover:bg-[var(--a-soft)]"
						onclick={signOut}>↩ Sign out</button
					>
				</div>
			</aside>

			<div class="min-w-0 flex-1">
				<!-- small screens: the same links in a top bar -->
				<nav
					class="sticky top-0 z-20 flex items-center gap-2 overflow-x-auto border-b border-[var(--a-line)] bg-white px-4 py-3 md:hidden"
				>
					<span class="mr-2 font-display font-extrabold">FF admin</span>
					{#each nav as item (item.href)}
						<a
							href={item.href}
							class="rounded-full px-3 py-1.5 text-sm font-semibold {$page.url.pathname.startsWith(
								item.href
							)
								? 'bg-[var(--a-ink)] text-white'
								: 'text-[var(--a-muted)]'}">{item.label}</a
						>
					{/each}
					<button
						type="button"
						class="ml-auto text-sm font-semibold text-[var(--a-muted)]"
						onclick={signOut}>Sign out</button
					>
				</nav>
				<main class="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
					<!-- each page slides in gently -->
					{#key $page.url.pathname}
						<div in:fly={{ y: 10, duration: 260, easing: cubicOut }}>
							{@render children()}
						</div>
					{/key}
				</main>
			</div>
		</div>
	{/if}
</div>
