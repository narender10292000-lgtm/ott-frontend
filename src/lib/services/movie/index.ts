import type { APIService } from '../core/api-service';

export type MovieQuery = {
	page?: number;
	perPage?: number;
	language?: string | null;
	sort?: string;
};

export class MovieService {
	constructor(private apiService: APIService) {}

	async getMovies() {
		const apiResponse = await this.apiService.performRequest(
			`${this.apiService.baseUrl}/api/v1/movies`
		);
		return apiResponse;
	}

	// One page of a platform's movies. Language and sort are applied by the API, across all pages.
	async getMoviesByOTT(ottId: string, { page = 1, perPage = 25, language, sort }: MovieQuery = {}) {
		const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
		if (language) params.set('language', language);
		if (sort) params.set('sort', sort);
		const apiResponse = await this.apiService.performRequest(
			`${this.apiService.baseUrl}/api/v1/platforms/${ottId}/movies?${params}`
		);
		return apiResponse;
	}
}
