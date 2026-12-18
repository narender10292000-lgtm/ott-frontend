<script lang="ts">
	import { formatCertificate, formatDate, getYear, type movie as Movie } from '$lib';
	import { spotlight } from '$lib/actions/spotlight';

	// A movie as a ticket: the stub carries the rating, the main part the essentials.
	export let movie: Movie;
	export let index = 0;
	export let isActive = false;

	$: number = String(index + 1).padStart(3, '0');
	$: year = getYear(movie.release_date);

	// The poster fills the stub once it has loaded; until then (or if the link is broken)
	// the stub shows the rating as before.
	let poster: string | null = null;
	const loadPoster = (src: string | undefined) => {
		poster = null;
		if (!src || typeof window === 'undefined') return; // images only load in the browser
		const probe = new Image();
		probe.onload = () => {
			if (movie.images?.poster === src) poster = src;
		};
		probe.src = src;
	};
	$: loadPoster(movie.images?.poster);
</script>

<article
	use:spotlight
	class="ticket group h-full min-h-[13rem] transition duration-500 ease-out lit:-translate-y-1.5 lit:rotate-[0.8deg] lit:bg-paper lit:text-on-paper lit:shadow-lift"
	class:is-lit={isActive}
>
	<div
		class="ticket-stub p-4 group-lit:border-paper-line sm:p-5 {poster
			? 'w-32'
			: 'w-24'} sm:w-[9.5rem]"
	>
		{#if poster}
			<div class="absolute inset-0 overflow-hidden rounded-l-ticket">
				<img src={poster} alt="" class="poster-in h-full w-full object-cover" />
				<!-- rating and certificate stay on the ticket, printed over the poster -->
				<div class="absolute inset-x-2 bottom-2 flex flex-wrap items-center gap-1">
					{#if movie.rating}
						<span
							class="rounded-md bg-on-paper/80 px-1.5 py-0.5 font-display text-[0.9375rem] font-extrabold text-paper backdrop-blur"
							>★ {movie.rating}</span
						>
					{/if}
					{#if movie.content_rating}
						<span
							class="rounded-md bg-paper/90 px-1.5 py-0.5 font-mono text-[0.6875rem] font-bold uppercase text-on-paper"
							>{formatCertificate(movie.content_rating)}</span
						>
					{/if}
				</div>
			</div>
		{:else}
			<span class="ticket-label opacity-60">Rating</span>
			<span
				class="font-display text-[2.5rem] font-extrabold leading-none tracking-[-0.05em] sm:text-[3.5rem]"
				>{movie.rating ?? '–'}</span
			>
			<span class="ticket-label opacity-60">
				{movie.content_rating ? `Rated ${formatCertificate(movie.content_rating)}` : 'Unrated'}
			</span>
		{/if}
	</div>

	<div class="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
		<div class="flex items-start justify-between gap-3">
			<div class="min-w-0">
				<p class="ticket-label opacity-60">No. {number}{year ? ` · ${year}` : ''}</p>
				<h3
					class="mt-2 font-display text-[1.375rem] font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-[1.75rem]"
				>
					{movie.title}
				</h3>
				{#if movie.languages?.length}
					<p class="mt-1.5 truncate text-small opacity-60">{movie.languages.join(' · ')}</p>
				{/if}
			</div>
			{#if movie.trailer_url}
				<span
					class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper text-on-paper group-lit:bg-on-paper group-lit:text-paper sm:h-11 sm:w-11"
					title="Has a trailer"
				>
					<svg class="ml-0.5 h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
						><path d="M8 5v14l11-7z" /></svg
					>
					<span class="sr-only">Has a trailer</span>
				</span>
			{/if}
		</div>

		{#if movie.description}
			<p class="mt-2.5 line-clamp-2 text-small opacity-70 sm:line-clamp-3">{movie.description}</p>
		{/if}
		{#if movie.tags?.length}
			<div class="mt-3 flex flex-wrap gap-1.5">
				{#each movie.tags as tag (tag)}
					<span class="stamp">{tag}</span>
				{/each}
			</div>
		{/if}

		<!-- the facts, in one row: when it streams, who made it, who is in it -->
		<dl class="mt-auto grid grid-cols-2 gap-x-4 gap-y-3 pt-4 sm:grid-cols-3">
			<div class="min-w-0">
				<dt class="ticket-label opacity-60">Streaming</dt>
				<dd class="mt-0.5 line-clamp-2 text-small font-semibold">
					{formatDate(movie.ott_release_date)}
				</dd>
			</div>
			<div class="min-w-0">
				<dt class="ticket-label opacity-60">Director</dt>
				<dd class="mt-0.5 line-clamp-2 text-small font-semibold">{movie.director}</dd>
			</div>
			<div class="hidden min-w-0 sm:block">
				<dt class="ticket-label opacity-60">Starring</dt>
				<dd class="mt-0.5 line-clamp-2 text-small font-semibold">{movie.cast?.actor ?? '–'}</dd>
			</div>
		</dl>
	</div>
</article>

<style>
	.poster-in {
		animation: poster-in 400ms var(--ease-out);
	}
	@keyframes poster-in {
		from {
			opacity: 0;
		}
	}
</style>
