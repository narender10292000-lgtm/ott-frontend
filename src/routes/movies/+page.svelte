<script lang="ts">
	import MovieCard from '$lib/components/MovieCard.svelte';
	import MovieDetailPopup from '$lib/components/MovieDetailPopup.svelte';
	import PlatformLogo from '$lib/components/PlatformLogo.svelte';
	import { onMount } from 'svelte';
	import { toast } from 'svelte-sonner';
	import { getPlatformTheme, type movie as MovieItem } from '$lib';
	import type { PageData } from './$types';

	export let data: PageData;

	type SortKey = 'latest' | 'rating' | 'title';
	const sortOptions: { key: SortKey; label: string }[] = [
		{ key: 'latest', label: 'Latest' },
		{ key: 'rating', label: 'Top rated' },
		{ key: 'title', label: 'A–Z' }
	];

	let selectedLanguage: string | null = null;
	let sortBy: SortKey = 'latest';
	let selectedMovie: MovieItem | null = null;
	let isDetailsOpen = false;

	$: movies = data.movies ?? [];
	$: platformName = data.platform?.name ?? data.ott ?? 'Platform';
	$: theme = getPlatformTheme(platformName);
	$: languages = [...new Set(movies.flatMap((movie) => movie.languages ?? []))].sort();
	$: filteredMovies = movies
		.filter((movie) => !selectedLanguage || movie.languages?.includes(selectedLanguage))
		.sort((a, b) => {
			if (sortBy === 'rating') return Number(b.rating ?? 0) - Number(a.rating ?? 0);
			if (sortBy === 'title') return a.title.localeCompare(b.title);
			return (b.ott_release_date ?? '').localeCompare(a.ott_release_date ?? '');
		});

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
</script>

<svelte:head>
	<title>{platformName} movies · FilmyFlicks</title>
</svelte:head>

<main class="pb-16" style="--brand: {theme.color}">
	<!-- platform header -->
	<section class="relative overflow-hidden border-b border-line/[0.06]">
		<div class="platform-light pointer-events-none absolute inset-0" aria-hidden="true"></div>
		<div class="grain pointer-events-none absolute inset-0 opacity-25" aria-hidden="true"></div>

		<div class="relative mx-auto max-w-7xl px-5 pb-8 pt-8 sm:px-8 sm:pb-10 sm:pt-12 lg:px-12">
			<a
				href="/"
				class="inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
			>
				<svg
					class="h-3.5 w-3.5"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
				>
					<path d="M13 8H3M7 4L3 8l4 4" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
				All platforms
			</a>

			<div class="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
				<div class="flex items-center gap-4 sm:gap-5">
					<div
						class="flex h-16 w-16 shrink-0 items-center justify-center rounded-panel border border-line/10 bg-canvas/50 p-3 shadow-card backdrop-blur sm:h-20 sm:w-20"
					>
						<PlatformLogo
							name={platformName}
							logoUrl={data.platform?.logo_url}
							class="h-full w-full"
						/>
					</div>
					<div class="min-w-0">
						<p class="eyebrow">Now streaming on</p>
						<h1
							class="mt-1 truncate font-display text-5xl leading-none tracking-[-0.01em] text-ink sm:text-6xl"
						>
							{platformName}
						</h1>
					</div>
				</div>

				<div class="flex flex-wrap items-center gap-2">
					<span class="chip text-ink">
						<span class="font-semibold tabular-nums">{movies.length}</span>
						{movies.length === 1 ? 'movie' : 'movies'}
					</span>
					{#each data.platform?.tags ?? [] as tag (tag.id)}
						<span class="chip capitalize">{tag.name}</span>
					{/each}
				</div>
			</div>
		</div>
	</section>

	<!-- filters -->
	{#if movies.length}
		<div
			class="sticky top-16 z-30 border-b border-line/[0.06] bg-canvas/80 backdrop-blur-xl backdrop-saturate-150"
		>
			<div
				class="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3 sm:px-8 lg:px-12"
			>
				<div
					class="no-scrollbar -mx-1 flex min-w-0 gap-1.5 overflow-x-auto px-1 [mask-image:linear-gradient(to_right,black_80%,transparent)] sm:[mask-image:none]"
					role="group"
					aria-label="Language"
				>
					{#each [null, ...languages] as language (language ?? 'all')}
						<button
							type="button"
							class="chip shrink-0 {selectedLanguage === language
								? 'border-transparent bg-ink text-canvas'
								: 'hover:border-line/20 hover:text-ink'}"
							aria-pressed={selectedLanguage === language}
							onclick={() => (selectedLanguage = language)}
						>
							{language ?? 'All languages'}
						</button>
					{/each}
				</div>

				<!-- phones: a compact select; larger screens: a segmented control -->
				<label class="relative shrink-0 sm:hidden">
					<span class="sr-only">Sort movies</span>
					<select
						bind:value={sortBy}
						class="appearance-none rounded-full border border-line/10 bg-line/[0.04] py-1 pl-3 pr-7 text-xs font-medium text-ink"
					>
						{#each sortOptions as option (option.key)}
							<option value={option.key}>{option.label}</option>
						{/each}
					</select>
					<svg
						class="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-faint"
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						aria-hidden="true"
					>
						<path d="M4 6l4 4 4-4" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
				</label>

				<div
					class="hidden shrink-0 rounded-full border border-line/10 bg-line/[0.03] p-0.5 sm:flex"
					role="group"
					aria-label="Sort movies"
				>
					{#each sortOptions as option (option.key)}
						<button
							type="button"
							class="rounded-full px-3 py-1 text-xs font-medium transition-colors {sortBy ===
							option.key
								? 'bg-line/10 text-ink'
								: 'text-ink-faint hover:text-ink'}"
							aria-pressed={sortBy === option.key}
							onclick={() => (sortBy = option.key)}
						>
							{option.label}
						</button>
					{/each}
				</div>
			</div>
		</div>
	{/if}

	<div class="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
		<!-- movies -->
		<section class="pt-6 sm:pt-8" aria-label="Movies">
			<div
				class="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5"
			>
				{#each filteredMovies as movie, index (movie.id)}
					<button
						type="button"
						class="card-in rounded-card text-left"
						style="--delay: {Math.min(index, 12) * 45}ms"
						onclick={() => openMovieDetails(movie)}
					>
						<MovieCard {movie} isActive={selectedMovie?.id === movie.id && isDetailsOpen} />
					</button>
				{:else}
					<div
						class="col-span-full rounded-panel border border-dashed border-line/10 px-6 py-20 text-center"
					>
						<p class="font-display text-3xl italic text-ink">Nothing here yet</p>
						<p class="mx-auto mt-2 max-w-sm text-sm text-ink-muted">
							{#if selectedLanguage}
								No {selectedLanguage} movies on {platformName}. Try another language.
							{:else}
								We haven't added movies for {platformName} yet. Check back soon.
							{/if}
						</p>
						<a
							href="/"
							class="mt-6 inline-flex rounded-full bg-ink px-4 py-2 text-sm font-medium text-canvas transition-opacity hover:opacity-90"
						>
							Browse other platforms
						</a>
					</div>
				{/each}
			</div>
		</section>
	</div>
</main>

{#if isDetailsOpen && selectedMovie}
	<MovieDetailPopup
		movie={selectedMovie}
		ott={platformName}
		logoUrl={data.platform?.logo_url}
		onclose={closeMovieDetails}
	/>
{/if}

<style>
	.platform-light {
		background:
			radial-gradient(
				70% 120% at 0% 0%,
				color-mix(in srgb, var(--brand) 30%, transparent),
				transparent 60%
			),
			radial-gradient(
				50% 90% at 100% 100%,
				color-mix(in srgb, var(--brand) 14%, transparent),
				transparent 70%
			);
	}

	.card-in {
		animation: card-in 650ms var(--ease-out) both;
		animation-delay: var(--delay);
	}

	@keyframes card-in {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}
</style>
