import { appService } from '$lib/services/core/app-service';
import type { PageLoad } from './$types';

type MovieItem = {
	title: string;
	genre: string;
	description: string;
	release_date: string;
	ott_release_date: string;
	director: string;
	music_director: string;
	cast: {
		actor: string;
		actress: string;
	};
	images: {
		poster: string;
		still1: string;
		still2: string;
	};
	ottLogos: string[];
};

export const load: PageLoad = async ({ url }) => {
	const ott = url.searchParams.get('ott');
	const ottId = url.searchParams.get('id');

	// const response = await fetch('/data/movies.json');
	// const movies = (await response.json()) as MovieItem[];
	// return { movies: movies as MovieItem[], ott };

	try {
		const response = await appService.movieService.getMoviesByOTT(ottId ?? '');
		if (response.status === 'success') {
			const movies = response.data as MovieItem[];
			return { movies, ott };
		}
	} catch (error) {
		console.error('Error fetching movies', error);
	}

	return { movies: [], ott };
};
