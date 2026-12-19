import type { APIService } from '../core/api-service';

export class PlatformService {
	constructor(private apiService: APIService) {}

	async getPlatforms() {
		// A handful of platforms: one page of up to 100 is all of them.
		return this.apiService.performRequest(
			`${this.apiService.baseUrl}/api/v1/platforms?per_page=100`
		);
	}

	async getPlatform(id: string) {
		return this.apiService.performRequest(`${this.apiService.baseUrl}/api/v1/platforms/${id}`);
	}
}
