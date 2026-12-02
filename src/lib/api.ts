import { PUBLIC_API_BASE_URL } from '$env/static/public';

export const BASE_URL = PUBLIC_API_BASE_URL;

export type MoviesMeta = {
	current_page: number;
	total_pages: number;
	total_count: number;
	per_page: number;
};
