<script lang="ts">
	import { getYear, type movie as Movie } from '$lib';
	import PosterArt from './PosterArt.svelte';

	export let movie: Movie;
	export let isActive = false;

	let posterFailed = false;
	let posterLoaded = false;

	// Catches posters that finished loading before the page hydrated, when no load event follows.
	const checkLoaded = (img: HTMLImageElement) => {
		if (img.complete) {
			if (img.naturalWidth > 0) posterLoaded = true;
			else posterFailed = true;
		}
	};

	$: year = getYear(movie.release_date);
	$: primaryLanguage = movie.languages?.[0];
	$: extraLanguages = Math.max((movie.languages?.length ?? 0) - 1, 0);
</script>

<article class="group">
	<div
		class="relative aspect-[2/3] overflow-hidden rounded-card border bg-surface shadow-card transition duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-pop {isActive
			? 'border-accent/60'
			: 'border-line/[0.07] group-hover:border-line/20'}"
	>
		<!-- generated poster, shown until (or instead of) the real one -->
		<div class="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105">
			<PosterArt title={movie.title} {year} />
		</div>
		{#if movie.images?.poster && !posterFailed}
			<img
				src={movie.images.poster}
				alt="{movie.title} poster"
				use:checkLoaded
				onload={() => (posterLoaded = true)}
				onerror={() => (posterFailed = true)}
				loading="lazy"
				decoding="async"
				class="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105 {posterLoaded
					? 'opacity-100'
					: 'opacity-0'}"
			/>
		{/if}

		<!-- top badges -->
		<div class="absolute inset-x-2 top-2 flex items-start justify-between gap-2">
			{#if movie.rating}
				<span
					class="inline-flex items-center gap-1 rounded-full bg-canvas/70 px-2 py-1 text-[11px] font-semibold tabular-nums text-ink backdrop-blur-md"
				>
					<svg
						class="h-3 w-3 text-rating"
						viewBox="0 0 20 20"
						fill="currentColor"
						aria-hidden="true"
					>
						<path
							d="M9.05 2.93c.3-.92 1.6-.92 1.9 0l1.07 3.29a1 1 0 00.95.69h3.46c.97 0 1.37 1.24.59 1.81l-2.8 2.03a1 1 0 00-.36 1.12l1.07 3.29c.3.92-.76 1.69-1.54 1.12l-2.8-2.03a1 1 0 00-1.18 0l-2.8 2.03c-.78.57-1.84-.2-1.54-1.12l1.07-3.29a1 1 0 00-.36-1.12L2.98 8.72c-.78-.57-.38-1.81.59-1.81h3.46a1 1 0 00.95-.69l1.07-3.29z"
						/>
					</svg>
					{movie.rating}
					<span class="sr-only">out of 10</span>
				</span>
			{/if}
			{#if movie.trailer_url}
				<span
					class="ml-auto inline-flex items-center gap-1 rounded-full bg-accent px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent-on"
				>
					<svg class="h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
						><path d="M8 5v14l11-7z" /></svg
					>
					Trailer
				</span>
			{/if}
		</div>

		<!-- hover: synopsis -->
		<div
			class="absolute inset-0 flex items-end bg-gradient-to-t from-canvas via-canvas/70 to-transparent p-3 opacity-0 transition-opacity duration-500 group-hover:opacity-100 sm:p-4"
		>
			<p class="line-clamp-4 text-xs leading-relaxed text-ink-muted">{movie.description}</p>
		</div>
	</div>

	<div class="mt-3 px-0.5">
		<h3
			class="truncate text-sm font-semibold tracking-tight text-ink transition-colors group-hover:text-accent"
		>
			{movie.title}
		</h3>
		<p class="mt-0.5 truncate text-xs text-ink-faint">
			{[year, primaryLanguage].filter(Boolean).join(' · ')}{extraLanguages
				? ` +${extraLanguages}`
				: ''}
		</p>
	</div>
</article>
