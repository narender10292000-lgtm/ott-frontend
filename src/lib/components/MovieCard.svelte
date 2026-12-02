<script lang="ts">
	import { formatDate, getYear, type movie as Movie } from '$lib';

	// A movie as a ticket: the stub carries the rating, the main part the essentials.
	export let movie: Movie;
	export let index = 0;
	export let ott: string | null = null;
	export let isActive = false;

	$: number = String(index + 1).padStart(3, '0');
	$: year = getYear(movie.release_date);
</script>

<article
	class="ticket group h-full min-h-[13rem] transition duration-500 ease-out hover:-translate-y-1.5 hover:rotate-[0.8deg] hover:bg-paper hover:text-on-paper hover:shadow-lift {isActive
		? 'ticket-paper shadow-lift'
		: ''}"
>
	<div class="ticket-stub w-24 p-4 group-hover:border-paper-line sm:w-32 sm:p-5">
		<span class="ticket-label opacity-60">Rating</span>
		<span
			class="font-display text-[2.5rem] font-extrabold leading-none tracking-[-0.05em] sm:text-[3.5rem]"
			>{movie.rating ?? '–'}</span
		>
		<span class="ticket-label opacity-60">
			{movie.content_rating ? `Rated ${movie.content_rating}` : 'Unrated'}
		</span>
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
			</div>
			{#if movie.trailer_url}
				<span
					class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper text-on-paper group-hover:bg-on-paper group-hover:text-paper sm:h-11 sm:w-11 {isActive
						? '!bg-on-paper !text-paper'
						: ''}"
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

		<dl class="mt-auto grid grid-cols-2 gap-x-4 gap-y-3 pt-4">
			<div class="min-w-0">
				<dt class="ticket-label opacity-60">{ott ? `On ${ott}` : 'Streaming'}</dt>
				<dd class="mt-0.5 text-small font-semibold">
					{formatDate(movie.ott_release_date)}
				</dd>
			</div>
			<div class="min-w-0">
				<dt class="ticket-label opacity-60">Language</dt>
				<dd class="mt-0.5 text-small font-semibold">{movie.languages?.join(', ')}</dd>
			</div>
			<div class="hidden min-w-0 sm:block">
				<dt class="ticket-label opacity-60">Director</dt>
				<dd class="mt-0.5 text-small font-semibold">{movie.director}</dd>
			</div>
			<div class="hidden min-w-0 sm:block">
				<dt class="ticket-label opacity-60">Starring</dt>
				<dd class="mt-0.5 text-small font-semibold">{movie.cast?.actor ?? '–'}</dd>
			</div>
		</dl>
	</div>
</article>
