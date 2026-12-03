<script lang="ts">
	import MovieCard from '$lib/components/MovieCard.svelte';
	import MovieDetailPopup from '$lib/components/MovieDetailPopup.svelte';
	import PlatformLogo from '$lib/components/PlatformLogo.svelte';
	import { onMount } from 'svelte';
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
	let sortBy: SortKey = 'rating';
	let selectedMovie: MovieItem | null = null;
	let isDetailsOpen = false;

	$: movies = data.movies ?? [];
	$: platformName = data.platform?.name ?? data.ott ?? 'Platform';
	$: languages = [...new Set(movies.flatMap((movie) => movie.languages ?? []))].sort();
	$: filteredMovies = movies
		.filter((movie) => !selectedLanguage || movie.languages?.includes(selectedLanguage))
		.sort((a, b) => {
			if (sortBy === 'rating') return Number(b.rating ?? 0) - Number(a.rating ?? 0);
			if (sortBy === 'title') return a.title.localeCompare(b.title);
			return (b.ott_release_date ?? '').localeCompare(a.ott_release_date ?? '');
		});
	$: selectedIndex = selectedMovie
		? filteredMovies.findIndex((movie) => movie.id === selectedMovie?.id)
		: -1;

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
					<h1 class="mt-2 flex flex-wrap gap-1 sm:gap-1.5" aria-label={platformName}>
						{#each platformName.toUpperCase().split('') as letter, index (index)}
							{#if letter === ' '}
								<span class="w-3 sm:w-5"></span>
							{:else}
								<span class="letter" aria-hidden="true">{letter}</span>
							{/if}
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
					{String(movies.length).padStart(2, '0')}
				</p>
				<p class="ticket-label text-ink-faint sm:mt-1">
					{movies.length === 1 ? 'Film' : 'Films'} showing
				</p>
			</div>
		</div>
	</section>

	<!-- filters -->
	{#if movies.length}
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
			<label class="flex shrink-0 items-center gap-2">
				<span class="ticket-label hidden text-ink-faint sm:inline">Sort</span>
				<select
					bind:value={sortBy}
					class="ticket-toggle appearance-none bg-canvas pr-3 text-ink"
					aria-label="Sort movies"
				>
					{#each sortOptions as option (option.key)}
						<option value={option.key}>{option.label} ▾</option>
					{/each}
				</select>
			</label>
		</div>
	{/if}

	<!-- tickets -->
	<section class="mt-6 grid gap-5 lg:grid-cols-2" aria-label="Movies">
		{#each filteredMovies as movie, index (movie.id)}
			<button
				type="button"
				class="print rounded-ticket text-left transition-transform active:scale-[0.98]"
				style="--d: {Math.min(index, 10) * 60}ms"
				onclick={() => openMovieDetails(movie)}
			>
				<MovieCard
					{movie}
					{index}
					ott={platformName}
					isActive={selectedMovie?.id === movie.id && isDetailsOpen}
				/>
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
		font-size: clamp(1.75rem, 1rem + 3vw, 3.25rem);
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
