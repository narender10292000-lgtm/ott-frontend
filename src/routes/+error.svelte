<script lang="ts">
	import { page } from '$app/stores';
</script>

<svelte:head>
	<title>{$page.status} · FilmyFlicks</title>
</svelte:head>

<main class="flex min-h-[70vh] items-center justify-center px-5 py-20 text-center">
	<div>
		<p
			class="bg-gradient-to-b from-ink/25 to-transparent bg-clip-text font-display text-[9rem] italic leading-none text-transparent sm:text-[12rem]"
		>
			{$page.status}
		</p>
		<h1 class="-mt-6 font-display text-4xl text-ink sm:text-5xl">
			{$page.status === 404 ? 'This scene was cut.' : 'Something went wrong.'}
		</h1>
		<p class="mx-auto mt-3 max-w-sm text-ink-muted">
			{$page.status === 404
				? "The page you're looking for isn't here."
				: ($page.error?.message ?? 'Please try again in a moment.')}
		</p>
		<a
			href="/"
			class="mt-8 inline-flex rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-canvas transition-opacity hover:opacity-90"
		>
			Back to platforms
		</a>
	</div>
</main>
