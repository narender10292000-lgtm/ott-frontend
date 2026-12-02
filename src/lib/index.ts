// place files you want to import through the `$lib` alias in this folder.
export type IconType =
	| 'search'
	| 'hamburger'
	| 'netflix'
	| 'apple-tv'
	| 'aha'
	| 'sonyliv'
	| 'hotstar'
	| 'jio'
	| 'zee5'
	| 'prime'
	| 'netflix';

export type platform = {
	id: string;
	name: string;
	logo_url: string;
	tags: Tag[];
};
export type Tag = {
	id: string;
	name: string;
};

export type movie = {
	id: string;
	title: string;
	description: string;
	release_date: string;
	ott_release_date: string;
	cast: { [role: string]: string };
	director: string;
	music_director: string;
	images: {
		poster?: string;
		still1?: string;
		still2?: string;
	};
	trailer_url: string | null;
	languages: string[];
	rating: string | null;
	content_rating: string | null;
	tags: string[];
};

// Local logos in /static, used when a platform's logo_url fails to load.
const localPlatformLogos: Record<string, string> = {
	netflix: '/netflix.png',
	'amazon prime': '/prime.png',
	'prime video': '/prime.png',
	'disney+ hotstar': '/disney-hotstar.png',
	jiohotstar: '/jio-hotstar.png',
	sonyliv: '/sonyliv.png',
	'sony liv': '/sonyliv.png',
	zee5: '/zee5.png',
	'apple tv+': '/apple-tv.png',
	aha: '/aha.png'
};

export const getLocalPlatformLogo = (name: string): string | undefined =>
	localPlatformLogos[name.trim().toLowerCase()];

// Returns the video id from youtube.com/watch?v=, youtu.be/ and youtube.com/embed/ links.
export const getYouTubeId = (url: string | null | undefined): string | null => {
	if (!url) return null;
	const match = url.match(
		/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
	);
	return match ? match[1] : null;
};

// Brand color for each platform, used for glows and accents. `monoLogo` turns a dark
// wordmark white so it stays readable on the dark theme.
export type PlatformTheme = { color: string; monoLogo?: boolean };

const platformThemes: Record<string, PlatformTheme> = {
	netflix: { color: '#e50914' },
	'amazon prime': { color: '#1a98ff', monoLogo: true },
	'prime video': { color: '#1a98ff', monoLogo: true },
	'disney+ hotstar': { color: '#1f80e0', monoLogo: true },
	jiohotstar: { color: '#7b4dff' },
	sonyliv: { color: '#6a4cf0' },
	'sony liv': { color: '#6a4cf0' },
	zee5: { color: '#a23ee0' },
	'apple tv+': { color: '#b8b8c2' },
	aha: { color: '#f56e33' }
};

const defaultPlatformTheme: PlatformTheme = { color: '#f7b955' };

export const getPlatformTheme = (name: string | null | undefined): PlatformTheme =>
	(name && platformThemes[name.trim().toLowerCase()]) || defaultPlatformTheme;

// "17 Dec 2021"; returns the input unchanged when it isn't a date.
export const formatDate = (dateValue: string | null | undefined): string => {
	if (!dateValue) return '';
	const date = new Date(dateValue);
	if (Number.isNaN(date.getTime())) return dateValue;
	return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const getYear = (dateValue: string | null | undefined): string => {
	const year = dateValue ? new Date(dateValue).getFullYear() : NaN;
	return Number.isNaN(year) ? '' : String(year);
};

// Whole days from one date to another, or null when either date is missing or invalid.
export const daysBetween = (from: string | null | undefined, to: string | null | undefined) => {
	if (!from || !to) return null;
	const diff = new Date(to).getTime() - new Date(from).getTime();
	return Number.isNaN(diff) ? null : Math.round(diff / 86_400_000);
};

// A stable hue (0-359) for a title, so its generated poster always has the same colors.
export const getTitleHue = (title: string): number => {
	let hash = 0;
	for (const char of title) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
	return hash % 360;
};

// Up to two initials from a title: "Pushpa: The Rise" -> "PT", "RRR" -> "RR".
export const getTitleInitials = (title: string): string => {
	const [first, second] = title.match(/[\p{L}\p{N}]+/gu) ?? [];
	if (!first) return '?';
	if (!second) return first.slice(0, 2).toUpperCase();
	return (first.charAt(0) + second.charAt(0)).toUpperCase();
};
