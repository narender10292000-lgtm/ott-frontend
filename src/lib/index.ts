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
	// One poster, then any extra pictures in the order the admin set them.
	images: {
		poster?: string;
		pictures?: string[];
	};
	trailer_url: string | null;
	languages: string[];
	rating: string | null;
	content_rating: string | null;
	tags: string[];
	platforms?: { id: string; name: string }[];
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

// Logos that are dark on a transparent background; they are shown white on the dark logo tile.
const darkLogos = new Set(['amazon prime', 'prime video', 'disney+ hotstar']);

export const hasDarkLogo = (name: string | null | undefined): boolean =>
	Boolean(name && darkLogos.has(name.trim().toLowerCase()));

// A three-letter, airport-style code for a platform: "Aha" -> "AHA", "Apple TV+" -> "APP".
export const getPlatformCode = (name: string | null | undefined): string =>
	(name ?? '')
		.replace(/[^\p{L}\p{N}]/gu, '')
		.slice(0, 3)
		.toUpperCase() || '---';

// "17 Dec 2021"; returns the input unchanged when it isn't a date.
export const formatDate = (dateValue: string | null | undefined): string => {
	if (!dateValue) return '';
	const date = new Date(dateValue);
	if (Number.isNaN(date.getTime())) return dateValue;
	const month = date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
	return `${date.getUTCDate()} ${month} ${date.getUTCFullYear()}`;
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

// Bar widths and gaps (in px) for a decorative barcode, generated from a stable seed such as an id.
export const getBarcode = (seed: string, count = 32): { width: number; gap: number }[] => {
	let hash = 2166136261;
	const bars: { width: number; gap: number }[] = [];
	for (let i = 0; i < count; i++) {
		const char = seed.charCodeAt(i % Math.max(seed.length, 1)) || 0;
		hash = Math.imul(hash ^ (char + i), 16777619) >>> 0;
		bars.push({ width: 1 + (hash % 3), gap: 1 + ((hash >>> 3) % 3) });
	}
	return bars;
};

/**
 * The platforms the home page shows, in this order. Anything else the API returns is left out.
 * Names are matched loosely, so "Prime Video" and "Amazon Prime" are both Prime.
 */
const PLATFORM_ORDER = ['netflix', 'prime', 'hotstar', 'apple', 'sonyliv', 'zee5'];

const platformRank = (name: string) => {
	const key = name.toLowerCase().replace(/[^a-z0-9]/g, '');
	return PLATFORM_ORDER.findIndex((match) => key.includes(match));
};

export const orderPlatforms = <T extends { name: string }>(platforms: T[]): T[] =>
	platforms
		.map((platform) => ({ platform, rank: platformRank(platform.name) }))
		.filter(({ rank }) => rank !== -1)
		.sort((a, b) => a.rank - b.rank)
		.map(({ platform }) => platform);

// The certificate as people know it: "UA" is shown as "U/A". The data keeps U, UA or A.
export const formatCertificate = (value: string | null | undefined): string =>
	value === 'UA' ? 'U/A' : (value ?? '');
