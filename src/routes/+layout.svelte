<script>
	import '../app.css';
	import Header from '$lib/components/Header.svelte';
	import { Toaster } from 'svelte-sonner';
</script>

<div class="relative isolate flex min-h-screen flex-col bg-canvas text-ink">
	<!-- ambient light and film grain behind every page -->
	<div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
		<div
			class="absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-accent/[0.13] blur-[120px]"
		></div>
		<div
			class="absolute -right-32 top-24 h-[28rem] w-[28rem] rounded-full bg-glow/[0.10] blur-[120px]"
		></div>
		<div class="grain absolute inset-0 opacity-[0.18]"></div>
	</div>

	<Header />

	<div class="flex-1">
		<slot />
	</div>

	<footer class="border-t border-line/[0.06] px-5 py-8 sm:px-8 lg:px-12">
		<div
			class="mx-auto flex max-w-7xl flex-col gap-2 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between"
		>
			<p>
				<span class="font-display text-base italic text-ink-muted">FilmyFlicks</span>
				<span class="mx-1.5">·</span>A movie guide for your streaming platforms.
			</p>
			<p>Trailers play from YouTube. We don't stream movies.</p>
		</div>
	</footer>
</div>
<Toaster richColors theme="dark" position="bottom-right" />
