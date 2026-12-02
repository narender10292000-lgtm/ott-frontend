import type { APIService } from '../core/api-service';

export class PlatformService {
	constructor(private apiService: APIService) {}

	async getPlatforms() {
		return this.apiService.performRequest(`${this.apiService.baseUrl}/api/v1/platforms`);
	}

	async getPlatform(id: string) {
		return this.apiService.performRequest(`${this.apiService.baseUrl}/api/v1/platforms/${id}`);
	}
}
