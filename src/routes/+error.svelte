<script lang="ts">
	import { page } from '$app/stores';
</script>

<svelte:head>
	<title>{$page.status} · FilmyFlicks</title>
</svelte:head>

<main class="flex min-h-[70vh] items-center justify-center px-5 py-20 text-center">
	<div class="flex flex-col items-center">
		<div class="ticket ticket-paper h-32 w-72 rotate-[-4deg] shadow-lift">
			<div class="ticket-stub w-20 items-center justify-center">
				<span class="font-display text-[1.75rem] font-extrabold">✕</span>
			</div>
			<div class="flex flex-col justify-center px-5 text-left">
				<p class="ticket-label text-paper-muted">Error {$page.status}</p>
				<p class="mt-1.5 font-display text-[1.5rem] font-extrabold leading-none tracking-[-0.04em]">
					{$page.status === 404 ? 'Invalid ticket' : 'Ticket jammed'}
				</p>
			</div>
		</div>
		<p class="mt-10 max-w-sm text-ink-muted">
			{$page.status === 404
				? "This page doesn't exist."
				: ($page.error?.message ?? 'Something went wrong. Please try again.')}
		</p>
		<a href="/" class="ticket-toggle mt-6 border-paper bg-paper text-on-paper"
			>Back to the box office</a
		>
	</div>
</main>
