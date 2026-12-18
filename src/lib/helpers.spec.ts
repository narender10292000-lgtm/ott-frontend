import { describe, it, expect } from 'vitest';
import {
	daysBetween,
	formatCertificate,
	formatDate,
	getBarcode,
	getPlatformCode,
	getYear,
	hasDarkLogo,
	orderPlatforms
} from '$lib';

describe('getPlatformCode', () => {
	it('takes the first three letters or digits of the name', () => {
		expect(getPlatformCode('Aha')).toBe('AHA');
		expect(getPlatformCode('Apple TV+')).toBe('APP');
		expect(getPlatformCode('Zee5')).toBe('ZEE');
		expect(getPlatformCode('')).toBe('---');
		expect(getPlatformCode(null)).toBe('---');
	});
});

describe('getBarcode', () => {
	it('is stable for the same seed and differs between seeds', () => {
		expect(getBarcode('abc')).toEqual(getBarcode('abc'));
		expect(getBarcode('abc')).not.toEqual(getBarcode('xyz'));
		expect(getBarcode('abc', 10)).toHaveLength(10);
		expect(getBarcode('').every((bar) => bar.width >= 1 && bar.gap >= 1)).toBe(true);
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

describe('hasDarkLogo', () => {
	it('matches names case-insensitively', () => {
		expect(hasDarkLogo(' Amazon Prime ')).toBe(true);
		expect(hasDarkLogo('Netflix')).toBe(false);
		expect(hasDarkLogo(null)).toBe(false);
	});
});

describe('orderPlatforms', () => {
	it('keeps only the chosen platforms, in the chosen order', () => {
		const names = [
			'Amazon Prime',
			'Disney+ Hotstar',
			'Zee5',
			'Aha',
			'Apple TV+',
			'SonyLIV',
			'Netflix'
		];
		const ordered = orderPlatforms(names.map((name) => ({ name }))).map(({ name }) => name);
		expect(ordered).toEqual([
			'Netflix',
			'Amazon Prime',
			'Disney+ Hotstar',
			'Apple TV+',
			'SonyLIV',
			'Zee5'
		]);
	});
});

describe('formatCertificate', () => {
	it('shows UA as U/A and leaves U and A alone', () => {
		expect(formatCertificate('UA')).toBe('U/A');
		expect(formatCertificate('U')).toBe('U');
		expect(formatCertificate(null)).toBe('');
	});
});
