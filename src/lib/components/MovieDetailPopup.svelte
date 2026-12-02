<script lang="ts">
	import { register } from 'swiper/element/bundle';
	import 'swiper/css';
	import 'swiper/css/pagination';
	import { cubicOut, quintOut } from 'svelte/easing';
	import TrailerPlayer from './TrailerPlayer.svelte';
	import PosterArt from './PosterArt.svelte';
	import PlatformLogo from './PlatformLogo.svelte';
	import { daysBetween, formatDate, getYear, type movie as MovieItem } from '$lib';

	register();

	export let movie: MovieItem;
	export let ott: string | null = null;
	export let logoUrl: string | null | undefined = null;
	export let onclose: () => void;

	let failedImages: string[] = [];

	$: slides = [movie.images?.poster, movie.images?.still1, movie.images?.still2].filter(
		(image): image is string => Boolean(image) && !failedImages.includes(image as string)
	);
	$: year = getYear(movie.release_date);
	$: daysToStreaming = daysBetween(movie.release_date, movie.ott_release_date);
	$: credits = [
		{ label: 'Director', value: movie.director },
		{ label: 'Music', value: movie.music_director },
		{ label: 'Lead actor', value: movie.cast?.actor },
		{ label: 'Lead actress', value: movie.cast?.actress }
	].filter((credit) => credit.value);

	const popupSwiperAction = (node: HTMLElement, currentSlides: string[]) => {
		const swiperEl = node as HTMLElement & {
			initialize?: () => void;
			swiper?: { update: () => void };
		};

		const applyConfig = (s: string[]) => {
			Object.assign(swiperEl, {
				slidesPerView: 1,
				loop: s.length > 1,
				speed: 1800,
				autoplay: { delay: 4200, disableOnInteraction: false, pauseOnMouseEnter: true },
				pagination: { clickable: true }
			});
			if (swiperEl.swiper) swiperEl.swiper.update();
			else swiperEl.initialize?.();
		};

		applyConfig(currentSlides);
		return { update: applyConfig };
	};

	const veil = (_node: Element, { duration = 280 } = {}) => ({
		duration,
		easing: cubicOut,
		css: (t: number) => `opacity: ${t};`
	});

	// Slides up as a sheet on phones; rises and scales in as a dialog on larger screens.
	const sheet = (_node: Element, { duration = 520 } = {}) => {
		const isPhone = window.matchMedia('(max-width: 639px)').matches;
		return {
			duration,
			easing: quintOut,
			css: (t: number, u: number) =>
				isPhone
					? `transform: translateY(${u * 100}%);`
					: `opacity: ${t}; transform: translateY(${u * 24}px) scale(${0.97 + 0.03 * t});`
		};
	};

	const focusOnMount = (node: HTMLElement) => {
		node.focus({ preventScroll: true });
	};
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape') onclose();
	}}
/>

<div
	transition:veil
	class="fixed inset-0 z-50 flex items-end justify-center bg-canvas/70 backdrop-blur-md sm:items-center sm:p-6"
	role="presentation"
	onclick={(e) => {
		if (e.target === e.currentTarget) onclose();
	}}
>
	<div
		transition:sheet
		class="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-panel border border-line/[0.08] bg-surface shadow-pop sm:max-h-[88vh] sm:rounded-panel"
		role="dialog"
		aria-modal="true"
		aria-labelledby="movie-dialog-title"
	>
		<!-- close -->
		<button
			type="button"
			aria-label="Close"
			class="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-line/15 bg-canvas/60 text-ink backdrop-blur-md transition-colors hover:bg-ink hover:text-canvas"
			use:focusOnMount
			onclick={onclose}
		>
			<svg class="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8">
				<path d="M4 4l8 8M12 4l-8 8" stroke-linecap="round" />
			</svg>
		</button>

		<div class="modal-content min-h-0 flex-1 overflow-y-auto overscroll-contain">
			<!-- backdrop -->
			<div class="relative h-56 overflow-hidden sm:h-72">
				<div class="absolute inset-0">
					<PosterArt title={movie.title} variant="backdrop" />
				</div>
				{#if slides.length > 0}
					<swiper-container
						use:popupSwiperAction={slides}
						class="movie-swiper absolute inset-0 h-full w-full"
						init="false"
					>
						{#each slides as still, index (still)}
							<swiper-slide>
								<img
									src={still}
									alt={`${movie.title} still ${index + 1}`}
									onerror={() => (failedImages = [...failedImages, still])}
									loading="eager"
									decoding="async"
									class="h-full w-full object-cover"
								/>
							</swiper-slide>
						{/each}
					</swiper-container>
				{/if}
				<div
					class="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-surface via-surface/40 to-transparent"
				></div>
				<!-- grab handle on phones -->
				<div
					class="absolute left-1/2 top-2.5 z-10 h-1 w-10 -translate-x-1/2 rounded-full bg-ink/40 sm:hidden"
				></div>
			</div>

			<div class="relative z-10 -mt-20 space-y-7 px-5 pb-8 sm:-mt-24 sm:px-8">
				<!-- title -->
				<header>
					{#if ott}
						<span
							class="chip mb-4 border-line/15 bg-canvas/60 py-1 pl-1.5 pr-3 text-ink backdrop-blur-md"
						>
							<span class="flex h-5 items-center">
								<PlatformLogo name={ott} {logoUrl} class="h-full w-auto max-w-[3.5rem]" />
							</span>
							Streaming on {ott}
						</span>
					{/if}
					<h2
						id="movie-dialog-title"
						class="font-display text-4xl leading-[1] tracking-[-0.01em] text-ink sm:text-5xl"
					>
						{movie.title}
					</h2>
					<div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-muted">
						{#if movie.rating}
							<span class="inline-flex items-center gap-1 font-semibold text-ink">
								<svg
									class="h-4 w-4 text-rating"
									viewBox="0 0 20 20"
									fill="currentColor"
									aria-hidden="true"
								>
									<path
										d="M9.05 2.93c.3-.92 1.6-.92 1.9 0l1.07 3.29a1 1 0 00.95.69h3.46c.97 0 1.37 1.24.59 1.81l-2.8 2.03a1 1 0 00-.36 1.12l1.07 3.29c.3.92-.76 1.69-1.54 1.12l-2.8-2.03a1 1 0 00-1.18 0l-2.8 2.03c-.78.57-1.84-.2-1.54-1.12l1.07-3.29a1 1 0 00-.36-1.12L2.98 8.72c-.78-.57-.38-1.81.59-1.81h3.46a1 1 0 00.95-.69l1.07-3.29z"
									/>
								</svg>
								{movie.rating}<span class="font-normal text-ink-faint">/10</span>
							</span>
						{/if}
						{#if movie.content_rating}
							<span
								class="rounded-md border border-line/20 px-1.5 py-px text-[11px] font-semibold uppercase tracking-wide text-ink-muted"
								>{movie.content_rating}</span
							>
						{/if}
						{#if year}<span>{year}</span>{/if}
						{#if movie.languages?.length}
							<span class="text-ink-faint" aria-hidden="true">·</span>
							<span>{movie.languages.join(', ')}</span>
						{/if}
					</div>
					{#if movie.tags?.length}
						<div class="mt-4 flex flex-wrap gap-1.5">
							{#each movie.tags as tag (tag)}
								<span class="chip capitalize">{tag}</span>
							{/each}
						</div>
					{/if}
				</header>

				<!-- trailer (renders nothing when the movie has no trailer) -->
				<TrailerPlayer trailerUrl={movie.trailer_url} title={movie.title} />

				<!-- story -->
				{#if movie.description}
					<section>
						<h3 class="eyebrow mb-2">The story</h3>
						<p class="text-[15px] leading-relaxed text-ink-muted sm:text-base">
							{movie.description}
						</p>
					</section>
				{/if}

				<!-- release timeline -->
				<section>
					<h3 class="eyebrow mb-3">Release</h3>
					<div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
						<div class="rounded-card border border-line/[0.07] bg-line/[0.02] px-4 py-3">
							<p class="text-[11px] uppercase tracking-[0.14em] text-ink-faint">In theatres</p>
							<p class="mt-1 text-sm font-semibold tabular-nums text-ink">
								{formatDate(movie.release_date) || '—'}
							</p>
						</div>
						<div class="flex flex-col items-center gap-1 text-ink-faint">
							<div class="flex items-center">
								<span class="h-1.5 w-1.5 rounded-full bg-ink-faint"></span>
								<span class="h-px w-6 bg-gradient-to-r from-ink-faint to-accent sm:w-10"></span>
								<span class="h-1.5 w-1.5 rounded-full bg-accent"></span>
							</div>
							{#if daysToStreaming !== null && daysToStreaming >= 0}
								<span class="whitespace-nowrap text-[10px] tabular-nums"
									>{daysToStreaming} days</span
								>
							{/if}
						</div>
						<div class="rounded-card border border-accent/25 bg-accent/[0.06] px-4 py-3">
							<p class="text-[11px] uppercase tracking-[0.14em] text-accent/80">Streaming</p>
							<p class="mt-1 text-sm font-semibold tabular-nums text-accent">
								{formatDate(movie.ott_release_date) || '—'}
							</p>
						</div>
					</div>
				</section>

				<!-- credits -->
				{#if credits.length}
					<section>
						<h3 class="eyebrow mb-3">Cast &amp; crew</h3>
						<dl
							class="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line/[0.07] bg-line/[0.07]"
						>
							{#each credits as credit (credit.label)}
								<div class="bg-surface px-4 py-3">
									<dt class="text-[11px] uppercase tracking-[0.14em] text-ink-faint">
										{credit.label}
									</dt>
									<dd class="mt-0.5 truncate text-sm font-medium text-ink">{credit.value}</dd>
								</div>
							{/each}
						</dl>
					</section>
				{/if}
			</div>
		</div>
	</div>
</div>

<style>
	.modal-content {
		animation: modal-settle 520ms var(--ease-out);
	}

	:global(.movie-swiper .swiper-pagination-bullets) {
		bottom: 5.5rem !important;
	}

	:global(.movie-swiper .swiper-pagination-bullet) {
		height: 0.4rem;
		width: 0.4rem;
		margin: 0 0.18rem;
		background: rgb(var(--color-ink) / 0.4);
		opacity: 1;
		transition: all 220ms ease;
	}

	:global(.movie-swiper .swiper-pagination-bullet-active) {
		width: 1.1rem;
		border-radius: 999px;
		background: rgb(var(--color-accent));
	}

	@keyframes modal-settle {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
	}
</style>
