import { orderPlatforms, type platform } from '$lib';
import { appService } from '$lib/services/core/app-service';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	let platformsList: platform[] = [];

	// try {
	// 	const response = await fetch(`${BASE_URL}/api/v1/platforms`);
	// 	if (!response.ok) throw new Error(`${response.status}`);
	// 	ottList = await response.json();
	// } catch
	// (error) {
	// 	console.error('Error fetching platforms', error);
	// }

	let loadError = false;

	try {
		const response = await appService.platformService.getPlatforms();
		if (response.status === 'success') {
			platformsList = orderPlatforms(response.data);
		}
	} catch (error) {
		console.error('Error fetching platforms', error);
		loadError = true;
	}

	return { platformsList, loadError };
};
