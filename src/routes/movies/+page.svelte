<script lang="ts">
	import MovieCard from '$lib/components/MovieCard.svelte';
	import MovieDetailPopup from '$lib/components/MovieDetailPopup.svelte';
	import PlatformLogo from '$lib/components/PlatformLogo.svelte';
	import SortMenu from '$lib/components/SortMenu.svelte';
	import { onDestroy, onMount } from 'svelte';
	import { page as pageStore } from '$app/stores';
	import { appService } from '$lib/services/core/app-service';
	import { toast } from 'svelte-sonner';
	import type { movie as MovieItem } from '$lib';
	import type { PageData } from './$types';

	export let data: PageData;

	type SortKey = 'rating' | 'latest' | 'title';
	const sortOptions: { key: SortKey; label: string }[] = [
		{ key: 'rating', label: 'Top rated' },
		{ key: 'latest', label: 'Latest' },
		{ key: 'title', label: 'A–Z' }
	];

	let selectedLanguage: string | null = null;
	let sortBy: string = 'rating';
	let selectedMovie: MovieItem | null = null;
	let isDetailsOpen = false;

	// The API sends 25 movies a page; more are loaded as you scroll. Language and sort are applied
	// by the API, so they cover every movie on the platform, not only the ones loaded so far.
	let movies: MovieItem[] = data.movies ?? [];
	let page = data.pagination?.current_page ?? 1;
	let totalPages = data.pagination?.total_pages ?? 1;
	let totalCount = data.pagination?.total_count ?? movies.length;
	let isLoadingMore = false;
	// True while a new language or sort is loading; the list dims instead of jumping.
	let refreshing = false;
	let request = 0;
	let sentinel: HTMLDivElement | undefined;

	$: platformName = data.platform?.name ?? data.ott ?? 'Platform';
	$: platformId = data.platform?.id ?? $pageStore.url.searchParams.get('id') ?? '';
	$: languages = data.languages ?? [];
	$: hasMore = page < totalPages;
	$: filteredMovies = movies;
	$: selectedIndex = selectedMovie
		? filteredMovies.findIndex((movie) => movie.id === selectedMovie?.id)
		: -1;

	const fetchPage = async (nextPage: number) => {
		const current = ++request;
		isLoadingMore = true;
		refreshing = nextPage === 1;
		try {
			const response = await appService.movieService.getMoviesByOTT(platformId, {
				page: nextPage,
				language: selectedLanguage,
				sort: sortBy
			});
			if (current !== request) return;
			movies = nextPage === 1 ? response.data : [...movies, ...response.data];
			page = response.pagination?.current_page ?? nextPage;
			totalPages = response.pagination?.total_pages ?? page;
			if (!selectedLanguage) totalCount = response.pagination?.total_count ?? movies.length;
		} catch (error) {
			console.error('Error fetching movies', error);
			toast.error('Could not load more movies. Please try again.');
		} finally {
			if (current === request) isLoadingMore = refreshing = false;
		}
	};

	// Changing the language or the sort starts again from page 1.
	let firstRun = true;
	$: {
		void selectedLanguage;
		void sortBy;
		if (firstRun) firstRun = false;
		else fetchPage(1);
	}

	const loadMore = () => {
		if (hasMore && !isLoadingMore) fetchPage(page + 1);
	};

	// Loads the next page when the end of the list scrolls into view.
	$: if (sentinel) observeSentinel(sentinel);
	let observer: IntersectionObserver | null = null;
	const observeSentinel = (node: HTMLElement) => {
		observer?.disconnect();
		observer = new IntersectionObserver((entries) => entries[0]?.isIntersecting && loadMore(), {
			rootMargin: '600px 0px'
		});
		observer.observe(node);
	};
	onDestroy(() => observer?.disconnect());

	onMount(() => {
		if (data.loadError) {
			toast.error('Failed to load movies. Please try again later.');
		}
	});

	const openMovieDetails = (movie: MovieItem) => {
		selectedMovie = movie;
		isDetailsOpen = true;
		document.body.style.overflow = 'hidden';
	};

	const closeMovieDetails = () => {
		isDetailsOpen = false;
		document.body.style.overflow = '';
	};

	const step = (offset: number) => {
		const next = filteredMovies[selectedIndex + offset];
		if (next) selectedMovie = next;
	};
</script>

<svelte:head>
	<title>{platformName} · FilmyFlicks</title>
</svelte:head>

<main class="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:px-12">
	<!-- marquee -->
	<section
		class="marquee relative mt-6 rounded-[1.25rem] border border-ticket-line bg-ticket/60 p-5 sm:mt-10 sm:p-8"
	>
		<div class="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
			<div class="flex items-center gap-4 sm:gap-8">
				<PlatformLogo
					name={platformName}
					logoUrl={data.platform?.logo_url}
					class="h-14 w-14 sm:h-24 sm:w-24"
				/>
				<div class="min-w-0">
					<p class="font-mono text-label font-semibold uppercase tracking-[0.24em] text-ink-muted">
						Now showing on
					</p>
					<!-- one tile per letter; a word never splits, it moves to the next line whole -->
					<h1
						class="mt-2 flex flex-wrap gap-x-3 gap-y-1.5 sm:gap-x-5 sm:gap-y-2"
						aria-label={platformName}
					>
						{#each platformName.toUpperCase().split(/\s+/) as word, wordIndex (wordIndex)}
							<span class="flex gap-1 sm:gap-1.5" aria-hidden="true">
								{#each word.split('') as letter, index (index)}
									<span class="letter">{letter}</span>
								{/each}
							</span>
						{/each}
					</h1>
					{#if data.platform?.tags?.length}
						<div class="mt-3 flex flex-wrap gap-2 text-ink-muted">
							{#each data.platform.tags as tag (tag.id)}
								<span class="stamp">{tag.name}</span>
							{/each}
						</div>
					{/if}
				</div>
			</div>
			<div class="flex items-baseline gap-3 sm:ml-auto sm:block sm:text-right">
				<p class="ticket-label text-ink-faint sm:order-none">Tickets</p>
				<p
					class="font-display text-[2.5rem] font-extrabold leading-none tracking-[-0.05em] sm:text-[4rem]"
				>
					{String(totalCount).padStart(2, '0')}
				</p>
				<p class="ticket-label text-ink-faint sm:mt-1">
					{totalCount === 1 ? 'Film' : 'Films'} showing
				</p>
			</div>
		</div>
	</section>

	<!-- filters -->
	{#if totalCount}
		<div class="mt-6 flex items-center justify-between gap-3">
			<div
				class="no-scrollbar -mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 py-1 [mask-image:linear-gradient(to_right,black_85%,transparent)] sm:[mask-image:none]"
				role="group"
				aria-label="Language"
			>
				{#each [null, ...languages] as language (language ?? 'all')}
					<button
						type="button"
						class="ticket-toggle"
						aria-pressed={selectedLanguage === language}
						onclick={() => (selectedLanguage = language)}
					>
						{language ?? 'All languages'}
					</button>
				{/each}
			</div>
			<SortMenu bind:value={sortBy} options={sortOptions} />
		</div>
	{/if}

	<!-- tickets -->
	<section
		class="mt-6 grid gap-5 transition-opacity duration-300 lg:grid-cols-2 {refreshing
			? 'opacity-50'
			: ''}"
		aria-label="Movies"
		aria-busy={refreshing}
	>
		{#each filteredMovies as movie, index (movie.id)}
			<button
				type="button"
				class="print min-w-0 rounded-ticket text-left transition-transform active:scale-[0.98]"
				style="--d: {Math.min(index, 10) * 60}ms"
				onclick={() => openMovieDetails(movie)}
			>
				<MovieCard {movie} {index} isActive={selectedMovie?.id === movie.id && isDetailsOpen} />
			</button>
		{:else}
			<div class="col-span-full flex flex-col items-center py-20 text-center">
				<span class="stamp rotate-[-8deg] border-[3px] px-5 py-2 text-[1.75rem] text-ink"
					>Sold out</span
				>
				<p class="mt-8 font-display text-title font-extrabold">No films on this screen yet</p>
				<p class="mt-2 text-ink-muted">
					{selectedLanguage
						? `Nothing in ${selectedLanguage}. Try another language.`
						: 'Check back soon, or try another screen.'}
				</p>
				<a href="/" class="ticket-toggle mt-8 border-paper bg-paper text-on-paper"
					>Back to the box office</a
				>
			</div>
		{/each}
	</section>

	<!-- the next page loads when this comes into view -->
	{#if hasMore}
		<div bind:this={sentinel} class="mt-10 flex justify-center" aria-live="polite">
			<p class="ticket-label text-ink-faint">{isLoadingMore ? 'Printing more tickets…' : ''}</p>
		</div>
	{/if}
</main>

{#if isDetailsOpen && selectedMovie}
	<MovieDetailPopup
		movie={selectedMovie}
		ott={platformName}
		logoUrl={data.platform?.logo_url}
		position="{String(selectedIndex + 1).padStart(2, '0')} / {String(
			filteredMovies.length
		).padStart(2, '0')}"
		onclose={closeMovieDetails}
		onprev={selectedIndex > 0 ? () => step(-1) : null}
		onnext={selectedIndex < filteredMovies.length - 1 ? () => step(1) : null}
	/>
{/if}

<style>
	/* light bulbs around the marquee */
	.marquee::before {
		content: '';
		position: absolute;
		inset: 8px;
		border: 3px dotted rgb(var(--color-ink) / 0.45);
		border-radius: 0.875rem;
		pointer-events: none;
		animation: bulbs 2.4s steps(2) infinite;
	}

	.letter {
		display: inline-block;
		border-radius: 4px;
		background: rgb(var(--color-paper));
		color: rgb(var(--color-on-paper));
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(1.5rem, 0.85rem + 3vw, 3.25rem);
		line-height: 1;
		padding: 0.12em 0.18em 0.16em;
		box-shadow: inset 0 -3px 0 rgb(var(--color-paper-line));
	}

	.print {
		animation: print 650ms var(--ease-out) backwards;
		animation-delay: var(--d);
	}

	@keyframes print {
		from {
			opacity: 0;
			transform: translateY(-14px);
			clip-path: inset(0 0 100% 0);
		}
		to {
			clip-path: inset(-60px);
		}
	}

	@keyframes bulbs {
		50% {
			opacity: 0.3;
		}
	}
</style>
