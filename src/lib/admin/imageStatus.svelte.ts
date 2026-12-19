// Tracks whether image links load, so the admin can flag a broken link before saving.
export type ImageState = 'loading' | 'ok' | 'broken';

export const createImageStatus = () => {
	const states = $state<Record<string, ImageState>>({});

	const check = (url: string) => {
		if (!url || states[url]) return;
		states[url] = 'loading';
		const probe = new Image();
		probe.onload = () => (states[url] = 'ok');
		probe.onerror = () => (states[url] = 'broken');
		probe.src = url;
	};

	return {
		get states() {
			return states;
		},
		check,
		of: (url: string): ImageState | undefined => (url ? states[url] : undefined)
	};
};
