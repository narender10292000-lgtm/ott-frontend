import type { Action } from 'svelte/action';

// On touch screens there is no hover, so the ticket crossing the middle of the screen gets the
// `is-lit` class while scrolling; tickets use the `lit:` Tailwind variant for that state.
// With a mouse this does nothing and plain hover is used instead.

let observer: IntersectionObserver | null = null;
let users = 0;

const getObserver = () =>
	(observer ??= new IntersectionObserver(
		(entries) => {
			for (const entry of entries) entry.target.classList.toggle('is-lit', entry.isIntersecting);
		},
		// a thin line across the middle of the viewport, so usually one ticket is lit at a time
		{ rootMargin: '-49% 0px -49% 0px' }
	));

export const spotlight: Action<HTMLElement, boolean | undefined> = (node, enabled = true) => {
	if (!enabled || !window.matchMedia('(hover: none)').matches) return;

	users += 1;
	getObserver().observe(node);

	return {
		destroy() {
			observer?.unobserve(node);
			node.classList.remove('is-lit');
			users -= 1;
			if (users === 0) {
				observer?.disconnect();
				observer = null;
			}
		}
	};
};
