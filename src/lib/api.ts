import { PUBLIC_API_BASE_URL } from '$env/static/public';

export const BASE_URL = PUBLIC_API_BASE_URL;

export type OttTag = {
	id: string;
	name: string;
};

export type OttItem = {
	id: string;
	name: string;
	logo_url: string;
	tags: OttTag[];
};

export type MovieItem = {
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
	trailer_url?: string;
	rating?: number;
	certification?: string;
	languages?: string[];
};

export type MoviesMeta = {
	current_page: number;
	total_pages: number;
	total_count: number;
	per_page: number;
};
