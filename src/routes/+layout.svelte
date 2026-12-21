<script>
	import '../app.css';
	import Header from '$lib/components/Header.svelte';
	import { navigating, page } from '$app/stores';
	import { Toaster } from 'svelte-sonner';
	import { fade } from 'svelte/transition';

	// The admin has its own layout, without the public header and footer.
	$: isAdmin = $page.url.pathname.startsWith('/admin');
</script>

<div class={isAdmin ? '' : 'flex min-h-screen flex-col bg-canvas text-ink'}>
	{#if $navigating && !isAdmin}
		<!-- a ticket "printing" while the next page loads -->
		<div
			class="fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden"
			role="progressbar"
			aria-label="Loading"
		>
			<div class="printing h-full w-1/3 bg-paper"></div>
		</div>
	{/if}

	{#if !isAdmin}
		<Header />
	{/if}

	<!-- public pages fade in softly when you move between them -->
	{#key isAdmin ? 'admin' : $page.url.pathname}
		<div class={isAdmin ? '' : 'flex-1'} in:fade={{ duration: isAdmin ? 0 : 220 }}>
			<slot />
		</div>
	{/key}

	{#if !isAdmin}
		<footer class="border-t border-line py-8">
			<div
				class="mx-auto flex max-w-7xl flex-col gap-2 px-5 font-mono sm:px-8 lg:px-12 text-label uppercase tracking-[0.12em] text-ink-faint sm:flex-row sm:items-center sm:justify-between"
			>
				<p class="flex items-center gap-2">
					<img src="/brand/watzon-icon-sm.png" alt="" class="h-6 w-auto" width="26" height="24" />
					<span class="wordmark font-display text-small font-extrabold normal-case tracking-tight"
						>WatzOn</span
					>
					· A movie guide for streaming
				</p>
				<p>Trailers play from YouTube · we don't stream movies</p>
			</div>
		</footer>
	{/if}
</div>
<Toaster theme={isAdmin ? 'light' : 'dark'} position="bottom-right" />

<style>
	.printing {
		animation: printing 1.1s var(--ease-out) infinite;
	}
	@keyframes printing {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(300%);
		}
	}
</style>
