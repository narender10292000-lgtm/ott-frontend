<script lang="ts">
	import '$lib/admin/admin.css';
	import '$lib/admin/toast.css';
	import Icon from '$lib/admin/Icon.svelte';
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { goto } from '$app/navigation';
	import { navigating, page } from '$app/stores';
	import { adminApi } from '$lib/admin/api';
	import { getToken } from '$lib/admin/session';

	let { children } = $props();

	// Sign-in and the preview frame have their own plain pages; everything else gets the sidebar.
	const bare = $derived(['/admin/login', '/admin/preview'].includes($page.url.pathname));
	let ready = $state(false);
	// On an edit page, phones show the Save bar at the bottom instead of the section tabs.
	const editing = $derived(/^\/admin\/(movies|platforms)\/[^/]+$/.test($page.url.pathname));

	const nav: { href: string; label: string; icon: 'film' | 'tv' | 'tag' }[] = [
		{ href: '/admin/movies', label: 'Movies', icon: 'film' },
		{ href: '/admin/platforms', label: 'Platforms', icon: 'tv' },
		{ href: '/admin/tags', label: 'Tags', icon: 'tag' }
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
	<link
		rel="stylesheet"
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
	/>
	<title>Admin · FilmyFlicks</title>
</svelte:head>

<div class="admin">
	{#if $navigating}<div class="a-progress" role="progressbar" aria-label="Loading"></div>{/if}
	{#if bare}
		{@render children()}
	{:else if ready}
		<div class="flex min-h-screen">
			<aside
				class="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-1 border-r border-[var(--a-line)] bg-white px-4 py-6 md:flex"
			>
				<a href="/admin/movies" class="mb-6 flex items-center gap-2 px-1">
					<img src="/brand/filmyflicks-icon.png" alt="" class="h-9 w-9 object-contain" />
					<span class="a-wordmark text-xl">FilmyFlicks</span>
					<span class="a-chip !px-2 !py-0.5 !text-[11px]">admin</span>
				</a>
				{#each nav as item (item.href)}
					{@const active = $page.url.pathname.startsWith(item.href)}
					<a
						href={item.href}
						class="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold transition-colors {active
							? 'a-nav-active'
							: 'text-[var(--a-muted)] hover:bg-[var(--a-soft)] hover:text-[var(--a-ink)]'}"
					>
						<Icon name={item.icon} size={19} />
						{item.label}
					</a>
				{/each}
				<div class="mt-auto flex flex-col gap-1">
					<a
						href="/"
						class="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--a-muted)] hover:bg-[var(--a-soft)]"
						><Icon name="external" size={16} /> View site</a
					>
					<button
						type="button"
						class="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[var(--a-muted)] hover:bg-[var(--a-soft)]"
						onclick={signOut}><Icon name="logout" size={16} /> Sign out</button
					>
				</div>
			</aside>

			<div class="min-w-0 flex-1">
				<!-- phones: a slim top bar, and the sections as tabs at the bottom -->
				<header
					class="sticky top-0 z-20 flex items-center gap-2 border-b border-[var(--a-line)] bg-white/90 px-4 py-3 backdrop-blur md:hidden"
				>
					<a href="/admin/movies" class="flex items-center gap-2">
						<img src="/brand/filmyflicks-icon.png" alt="" class="h-7 w-7 object-contain" />
						<span class="a-wordmark text-lg">FilmyFlicks</span>
						<span class="a-chip !px-2 !py-0.5 !text-[11px]">admin</span>
					</a>
					<a
						href="/"
						class="ml-auto text-sm font-semibold text-[var(--a-muted)]"
						aria-label="View site">↗ Site</a
					>
					<button
						type="button"
						class="ml-3 text-sm font-semibold text-[var(--a-muted)]"
						onclick={signOut}>Sign out</button
					>
				</header>
				{#if !editing}
					<nav
						class="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-[var(--a-line)] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
						aria-label="Sections"
					>
						{#each nav as item (item.href)}
							{@const active = $page.url.pathname.startsWith(item.href)}
							<a
								href={item.href}
								class="flex flex-col items-center gap-0.5 py-2.5 text-xs font-semibold transition-colors {active
									? 'text-[var(--a-purple)]'
									: 'text-[var(--a-muted)]'}"
							>
								<span
									class="flex h-7 w-12 items-center justify-center rounded-full text-base transition-colors {active
										? 'a-tab-active'
										: ''}"
									aria-hidden="true"><Icon name={item.icon} size={18} /></span
								>
								{item.label}
							</a>
						{/each}
					</nav>
				{/if}
				<main class="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-8 sm:pt-8 md:pb-10">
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
