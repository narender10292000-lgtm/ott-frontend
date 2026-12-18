import type { movie, platform } from '$lib';
import type { MoviesMeta } from '$lib/api';
import { appService } from '$lib/services/core/app-service';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url }) => {
	const ott = url.searchParams.get('ott');
	const ottId = url.searchParams.get('id');

	let movies: movie[] = [];
	let pagination: MoviesMeta | null = null;
	let languages: string[] = [];
	let platformDetails: platform | null = null;
	let loadError = false;

	const [moviesResult, platformResult] = await Promise.allSettled([
		appService.movieService.getMoviesByOTT(ottId ?? '', { sort: 'rating' }),
		ottId ? appService.platformService.getPlatform(ottId) : Promise.resolve(null)
	]);

	if (moviesResult.status === 'fulfilled') {
		if (moviesResult.value.status === 'success') {
			movies = moviesResult.value.data;
			pagination = moviesResult.value.pagination ?? null;
			languages = moviesResult.value.languages ?? [];
		}
	} else {
		console.error('Error fetching movies', moviesResult.reason);
		loadError = true;
	}

	// The platform is only used for the page header (logo and tags), so a failure here is not
	// shown to the user. The endpoint returns the platform itself rather than {status, data}.
	if (platformResult.status === 'fulfilled' && platformResult.value) {
		platformDetails = platformResult.value.data ?? platformResult.value;
	}

	return { movies, pagination, languages, ott, platform: platformDetails, loadError };
};
