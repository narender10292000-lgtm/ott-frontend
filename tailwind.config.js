/** Reads a color token from src/app.css so Tailwind's opacity modifier (bg-paper/80) works. */
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

/**
 * `lit:` styles a ticket that is in focus: hovered with a mouse, or given the `is-lit` class
 * (the ticket in the middle of the screen on touch devices, see $lib/actions/spotlight.ts).
 * `group-lit:` does the same for children of a `group` ticket.
 */
const litVariants = ({ addVariant }) => {
	addVariant('lit', ['@media (hover: hover) { &:hover }', '&.is-lit']);
	addVariant('group-lit', ['@media (hover: hover) { .group:hover & }', '.group.is-lit &']);
};

/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				canvas: token('canvas'),
				line: token('line'),
				ticket: {
					DEFAULT: token('ticket'),
					line: token('ticket-line')
				},
				paper: {
					DEFAULT: token('paper'),
					line: token('paper-line'),
					muted: token('paper-muted')
				},
				ink: {
					DEFAULT: token('ink'),
					muted: token('ink-muted'),
					faint: token('ink-faint')
				},
				'on-paper': token('on-paper')
			},
			fontFamily: {
				display: 'var(--font-display)',
				sans: 'var(--font-sans)',
				mono: 'var(--font-mono)'
			},
			fontSize: {
				hero: ['var(--text-hero)', { lineHeight: '0.88', letterSpacing: '-0.05em' }],
				display: ['var(--text-display)', { lineHeight: '0.92', letterSpacing: '-0.045em' }],
				title: ['var(--text-title)', { lineHeight: '1.02', letterSpacing: '-0.04em' }],
				body: ['var(--text-body)', { lineHeight: '1.6' }],
				small: ['var(--text-small)', { lineHeight: '1.5' }],
				label: ['var(--text-label)', { lineHeight: '1.3' }]
			},
			borderRadius: {
				ticket: 'var(--radius-ticket)',
				pass: 'var(--radius-pass)'
			},
			boxShadow: {
				lift: 'var(--shadow-lift)'
			},
			transitionTimingFunction: {
				out: 'var(--ease-out)'
			}
		}
	},
	plugins: [litVariants]
};
