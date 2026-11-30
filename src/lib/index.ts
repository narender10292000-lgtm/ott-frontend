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
