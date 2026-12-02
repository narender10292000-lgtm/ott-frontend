import { describe, it, expect } from 'vitest';
import { getLocalPlatformLogo, getYouTubeId } from '$lib';

describe('getYouTubeId', () => {
	it('reads the id from watch, short, embed and shorts links', () => {
		expect(getYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
		expect(getYouTubeId('https://www.youtube.com/watch?feature=share&v=dQw4w9WgXcQ')).toBe(
			'dQw4w9WgXcQ'
		);
		expect(getYouTubeId('https://youtu.be/dQw4w9WgXcQ?t=10')).toBe('dQw4w9WgXcQ');
		expect(getYouTubeId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
		expect(getYouTubeId('https://youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
	});

	it('returns null for empty or non-YouTube links', () => {
		expect(getYouTubeId(null)).toBeNull();
		expect(getYouTubeId('')).toBeNull();
		expect(getYouTubeId('https://vimeo.com/123456')).toBeNull();
	});
});

describe('getLocalPlatformLogo', () => {
	it('matches API platform names regardless of case', () => {
		expect(getLocalPlatformLogo('Zee5')).toBe('/zee5.png');
		expect(getLocalPlatformLogo('Apple TV+')).toBe('/apple-tv.png');
		expect(getLocalPlatformLogo('Disney+ Hotstar')).toBe('/disney-hotstar.png');
		expect(getLocalPlatformLogo('Unknown')).toBeUndefined();
	});
});
