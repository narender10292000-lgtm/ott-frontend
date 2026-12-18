import { browser } from '$app/environment';

// The sign-in token lives only in this browser tab (sessionStorage): closing the tab signs you out.
const KEY = 'filmyflicks-admin-token';

export const getToken = (): string | null => {
	if (!browser) return null;
	try {
		return sessionStorage.getItem(KEY);
	} catch {
		return null;
	}
};

export const setToken = (token: string) => {
	try {
		sessionStorage.setItem(KEY, token);
	} catch {
		// Private mode can block storage; the admin then works until the page reloads.
	}
};

export const clearToken = () => {
	try {
		sessionStorage.removeItem(KEY);
	} catch {
		// Nothing to clear.
	}
};
