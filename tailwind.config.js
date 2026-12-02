/** Reads a color token from src/app.css so Tailwind's opacity modifier (bg-accent/20) works. */
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				canvas: token('canvas'),
				surface: {
					DEFAULT: token('surface'),
					raised: token('surface-raised')
				},
				line: token('line'),
				ink: {
					DEFAULT: token('ink'),
					muted: token('ink-muted'),
					faint: token('ink-faint')
				},
				accent: {
					DEFAULT: token('accent'),
					strong: token('accent-strong'),
					on: token('on-accent')
				},
				glow: token('glow'),
				rating: token('rating')
			},
			fontFamily: {
				sans: 'var(--font-sans)',
				display: 'var(--font-display)'
			},
			borderRadius: {
				card: 'var(--radius-md)',
				panel: 'var(--radius-lg)',
				control: 'var(--radius-sm)'
			},
			boxShadow: {
				card: 'var(--shadow-card)',
				pop: 'var(--shadow-pop)'
			},
			transitionTimingFunction: {
				out: 'var(--ease-out)'
			}
		}
	},
	plugins: []
};
