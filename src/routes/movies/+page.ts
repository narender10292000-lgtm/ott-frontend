import type { movie } from '$lib';
import { appService } from '$lib/services/core/app-service';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url }) => {
	const ott = url.searchParams.get('ott');
	const ottId = url.searchParams.get('id');

	let movies: movie[] = [];
	let loadError = false;

	try {
		const response = await appService.movieService.getMoviesByOTT(ottId ?? '');
		if (response.status === 'success') {
			movies = response.data;
		}
	} catch (error) {
		console.error('Error fetching movies', error);
		loadError = true;
	}

	return { movies, ott, loadError };
};
