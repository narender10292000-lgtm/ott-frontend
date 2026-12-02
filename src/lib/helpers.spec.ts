import { describe, it, expect } from 'vitest';
import {
	daysBetween,
	formatDate,
	getPlatformTheme,
	getTitleHue,
	getTitleInitials,
	getYear
} from '$lib';

describe('getTitleInitials', () => {
	it('uses the first letter of the first two words', () => {
		expect(getTitleInitials('Pushpa: The Rise')).toBe('PT');
		expect(getTitleInitials('Killers of the Flower Moon')).toBe('KO');
	});

	it('uses two letters of a single word, and ? for no words', () => {
		expect(getTitleInitials('RRR')).toBe('RR');
		expect(getTitleInitials('...')).toBe('?');
	});
});

describe('getTitleHue', () => {
	it('is stable and within 0-359', () => {
		const hue = getTitleHue('Karthikeya 2');
		expect(hue).toBe(getTitleHue('Karthikeya 2'));
		expect(hue).toBeGreaterThanOrEqual(0);
		expect(hue).toBeLessThan(360);
	});
});

describe('dates', () => {
	it('formats dates and years, and passes through bad values', () => {
		expect(formatDate('2021-12-17')).toBe('17 Dec 2021');
		expect(formatDate('soon')).toBe('soon');
		expect(formatDate(null)).toBe('');
		expect(getYear('2021-12-17')).toBe('2021');
		expect(getYear('soon')).toBe('');
	});

	it('counts days between two dates', () => {
		expect(daysBetween('2021-12-17', '2022-01-07')).toBe(21);
		expect(daysBetween(null, '2022-01-07')).toBeNull();
		expect(daysBetween('soon', '2022-01-07')).toBeNull();
	});
});

describe('getPlatformTheme', () => {
	it('matches names case-insensitively and falls back to the accent', () => {
		expect(getPlatformTheme(' Netflix ').color).toBe('#e50914');
		expect(getPlatformTheme('Amazon Prime').monoLogo).toBe(true);
		expect(getPlatformTheme('Unknown').color).toBe('#f7b955');
		expect(getPlatformTheme(null).color).toBe('#f7b955');
	});
});
