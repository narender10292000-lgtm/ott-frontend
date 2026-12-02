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
