import { goto } from '$app/navigation';
import { PUBLIC_API_BASE_URL } from '$env/static/public';
import type { movie, platform } from '$lib';
import type { MoviesMeta } from '$lib/api';
import { clearToken, getToken, setToken } from './session';

export type FieldErrors = Record<string, string[]>;

// An error from the admin API, with per-field messages when the data didn't pass the rules.
export class AdminApiError extends Error {
	status: number;
	errors: FieldErrors;

	constructor(message: string, status: number, errors: FieldErrors = {}) {
		super(message);
		this.name = 'AdminApiError';
		this.status = status;
		this.errors = errors;
	}
}

export type Page<T> = { data: T[]; pagination: MoviesMeta };
export type AdminPlatform = platform & { movie_count?: number };
export type AdminTag = { id: string; name: string; movie_count: number; platform_count: number };

export type MovieInput = {
	title: string;
	description: string;
	release_date: string;
	ott_release_date: string;
	director: string;
	music_director: string;
	rating: number | null;
	content_rating: string;
	languages: string[];
	cast: { actor: string; actress: string };
	poster_url: string;
	picture_urls: string[];
	trailer_url: string;
	platform_ids: string[];
	tag_names: string[];
};

export type PlatformInput = { name: string; logo_url: string; tag_names: string[] };

type RequestOptions = {
	method?: string;
	body?: unknown;
	query?: Record<string, string | number | null>;
};

const request = async (path: string, { method = 'GET', body, query }: RequestOptions = {}) => {
	const url = new URL(`${PUBLIC_API_BASE_URL}/api/v1/admin${path}`);
	for (const [key, value] of Object.entries(query ?? {})) {
		if (value !== null && value !== '') url.searchParams.set(key, String(value));
	}

	const headers: Record<string, string> = { Accept: 'application/json' };
	const token = getToken();
	if (token) headers.Authorization = `Bearer ${token}`;
	if (body !== undefined) headers['Content-Type'] = 'application/json';

	const response = await fetch(url, {
		method,
		headers,
		body: body === undefined ? undefined : JSON.stringify(body)
	});

	if (response.status === 204) return null;
	const json = await response.json().catch(() => ({}));

	if (response.status === 401 && path !== '/session') {
		// The token is missing or expired: back to sign in, then return here.
		clearToken();
		const next = encodeURIComponent(location.pathname + location.search);
		await goto(`/admin/login?next=${next}`);
		throw new AdminApiError('Please sign in again', 401);
	}
	if (!response.ok) {
		throw new AdminApiError(json.message ?? 'Something went wrong', response.status, json.errors);
	}
	return json;
};

export const adminApi = {
	async signIn(password: string) {
		const json = await request('/session', { method: 'POST', body: { password } });
		setToken(json.data.token);
	},
	async isSignedIn() {
		if (!getToken()) return false;
		try {
			await request('/session');
			return true;
		} catch {
			return false;
		}
	},
	signOut() {
		clearToken();
	},

	platforms: {
		list: (q = '', page = 1): Promise<Page<AdminPlatform>> =>
			request('/platforms', { query: { q, page, per_page: 100 } }),
		get: async (id: string): Promise<AdminPlatform> => (await request(`/platforms/${id}`)).data,
		save: async (id: string | null, input: PlatformInput): Promise<AdminPlatform> =>
			(
				await request(id ? `/platforms/${id}` : '/platforms', {
					method: id ? 'PATCH' : 'POST',
					body: input
				})
			).data,
		remove: (id: string) => request(`/platforms/${id}`, { method: 'DELETE' })
	},

	movies: {
		list: (q = '', platformId = '', page = 1): Promise<Page<movie>> =>
			request('/movies', { query: { q, platform_id: platformId, page } }),
		get: async (id: string): Promise<movie> => (await request(`/movies/${id}`)).data,
		save: async (id: string | null, input: MovieInput): Promise<movie> =>
			(
				await request(id ? `/movies/${id}` : '/movies', {
					method: id ? 'PATCH' : 'POST',
					body: input
				})
			).data,
		remove: (id: string) => request(`/movies/${id}`, { method: 'DELETE' })
	},

	tags: {
		list: (q = ''): Promise<Page<AdminTag>> => request('/tags', { query: { q, per_page: 100 } }),
		create: (name: string) => request('/tags', { method: 'POST', body: { name } }),
		rename: (id: string, name: string) =>
			request(`/tags/${id}`, { method: 'PATCH', body: { name } }),
		remove: (id: string) => request(`/tags/${id}`, { method: 'DELETE' }),
		merge: (id: string, intoId: string) =>
			request(`/tags/${id}/merge`, { method: 'POST', body: { into_id: intoId } })
	}
};

// Turns an error into a message for a toast.
export const errorMessage = (error: unknown) =>
	error instanceof AdminApiError
		? error.message
		: 'Could not reach the server. Is the API running?';
