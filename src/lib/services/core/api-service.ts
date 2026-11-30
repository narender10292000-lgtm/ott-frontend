import { NetworkError } from './errors';
import { PUBLIC_API_BASE_URL } from '$env/static/public';

export class APIService {
	baseUrl = PUBLIC_API_BASE_URL;

	async performRequest(url: string, options: RequestInit = {}) {
		const response = await fetch(url, options);
		if (!response.ok) throw new NetworkError('Request failed', response);
		return response.json();
	}
}
