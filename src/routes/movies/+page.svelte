<script lang="ts">
	import MovieCard from '$lib/components/MovieCard.svelte';
	import MovieDetailPopup from '$lib/components/MovieDetailPopup.svelte';
	import { fly } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	type MovieItem = {
		title: string;
		genre: string;
		description: string;
		release_date: string;
		ott_release_date: string;
		director: string;
		music_director: string;
		cast: { actor: string; actress: string };
		images: { poster: string; still1: string; still2: string };
		ottLogos: string[];
		trailer_url?: string;
		rating?: number;
		certification?: string;
		languages?: string[];
	};

	export let data: { movies: MovieItem[]; ott: string | null };

	$: movies = (data.movies ?? []) as MovieItem[];
	$: filteredMovies = movies;
	$: console.log('Filtered Movies:', filteredMovies);
	let selectedMovie: MovieItem | null = null;
	let isDetailsOpen = false;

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

<main
	in:fly={{ x: 400, duration: 550, easing: quintOut }}
	class="relative px-4 pb-6 pt-6 sm:px-6 lg:px-12 lg:pb-10"
>
	<div class="relative mx-auto max-w-6xl">
		<div class="mb-6 h-px w-16 bg-gradient-to-r from-[#e8a145]/60 to-transparent"></div>

		<section>
			<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{#each [...filteredMovies, ...filteredMovies] as movie}
					<button
						type="button"
						class="text-left outline-none focus-visible:ring-2 focus-visible:ring-[#e8a145] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e0e11]"
						onclick={() => openMovieDetails(movie)}
					>
						<MovieCard {movie} isActive={selectedMovie?.title === movie.title && isDetailsOpen} />
					</button>
				{/each}
			</div>
		</section>
	</div>
</main>

{#if isDetailsOpen && selectedMovie}
	<MovieDetailPopup movie={selectedMovie} onclose={closeMovieDetails} />
{/if}

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>
