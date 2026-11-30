import type { APIService } from '../core/api-service';

export class MovieService {
	constructor(private apiService: APIService) {}

	async getMovies() {
		const apiResponse = await this.apiService.performRequest(
			`${this.apiService.baseUrl}/api/v1/movies`
		);
		return apiResponse;
	}

	async getMoviesByOTT(ottId: string) {
		const apiResponse = await this.apiService.performRequest(
			`${this.apiService.baseUrl}/api/v1/platforms/${ottId}/movies`
		);
		return apiResponse;
	}
}
