<script lang="ts">
	import { register } from 'swiper/element/bundle';
	import 'swiper/css';
	import 'swiper/css/pagination';
	import { cubicOut, quintOut } from 'svelte/easing';

	register();

	type MovieItem = {
		title: string;
		genre: string;
		description: string;
		release_date: string;
		ott_release_date: string;
		director: string;
		music_director: string;
		cast: { actor: string; actress: string };
		images: { poster: string; still1: string; still2: string };
		ottLogos: string[];
		trailer_url?: string;
		rating?: number;
		certification?: string;
		languages?: string[];
	};

	export let movie: MovieItem;
	export let onclose: () => void;

	$: slides = [movie.images.poster, movie.images.still1, movie.images.still2].filter(Boolean);

	const formatDate = (dateValue: string) => {
		const date = new Date(dateValue);
		if (Number.isNaN(date.getTime())) return dateValue;
		return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
	};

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

	const veil = (_node: Element, { duration = 260 } = {}) => ({
		duration,
		easing: cubicOut,
		css: (t: number) => `opacity: ${t}; backdrop-filter: blur(${t * 6}px);`
	});

	const portalMorph = (_node: Element, { duration = 620 } = {}) => ({
		duration,
		easing: quintOut,
		css: (t: number, u: number) => {
			const pulse = Math.sin(Math.PI * t) * 0.07;
			const sx = 0.66 + 0.34 * t + pulse;
			const sy = 0.34 + 0.66 * t - pulse * 0.6;
			return `
				transform-origin: 0% 0%;
				transform: perspective(1100px) translate3d(${u * 22}px, ${u * 52}px, 0) rotateX(${u * 9}deg) rotateY(${-u * 7}deg) scale(${sx}, ${sy});
				clip-path: inset(${u * 22}% ${u * 22 * 0.35}% ${u * 22 * 0.2}% ${u * 22 * 0.1}% round ${26 - t * 8}px);
				opacity: ${t};
				filter: blur(${u * 4}px) saturate(${0.75 + t * 0.25});
			`;
		}
	});
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape') onclose();
	}}
/>

<div
	transition:veil
	class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[6px] p-4 sm:p-5"
	role="button"
	tabindex="0"
	onclick={(e) => {
		if (e.target === e.currentTarget) onclose();
	}}
	onkeydown={(e) => {
		if (e.key === 'Enter' || e.key === ' ') onclose();
	}}
>
	<div
		transition:portalMorph
		class="modal-shell flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/[0.06] bg-[#0d0d14] shadow-[0_32px_80px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.06)]"
	>
		<!-- Hero banner -->
		<div class="relative h-64 overflow-hidden sm:h-72">
			{#if slides.length > 0}
				<swiper-container
					use:popupSwiperAction={slides}
					class="movie-swiper absolute inset-0 h-full w-full"
					init="false"
				>
					{#each slides as still, index}
						<swiper-slide>
							<img
								src={still}
								alt={`${movie.title} still ${index + 1}`}
								loading="eager"
								decoding="async"
								class="h-full w-full object-cover"
							/>
						</swiper-slide>
					{/each}
				</swiper-container>
			{/if}

			<!-- gradient scrim -->
			<div
				class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
			></div>

			<!-- close -->
			<button
				type="button"
				aria-label="Close"
				class="absolute right-3 top-3 z-10 flex h-6 items-center justify-center rounded-full border border-white/10 bg-black/50 px-2.5 text-[11px] font-medium text-white/70 transition-colors hover:bg-white/20 hover:text-white backdrop-blur-sm"
				onclick={onclose}
			>
				close
			</button>

			<!-- title + rating overlay -->
			<div class="absolute bottom-0 left-0 right-0 z-10 px-5 pb-2 sm:px-6">
				<div class="inline-block rounded-xl bg-black/40 px-3 py-2 backdrop-blur-sm">
					<h2 class="text-lg font-black leading-tight text-white sm:text-xl">{movie.title}</h2>
					<div class="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
						{#if movie.rating}
							<span class="flex items-center gap-1">
								<svg class="h-3 w-3 text-[#e8a145]" viewBox="0 0 20 20" fill="currentColor">
									<path
										d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
									/>
								</svg>
								<span class="text-sm font-bold text-[#e8a145]">{movie.rating}</span>
								<span class="text-[10px] text-white/40">/10</span>
							</span>
						{/if}
						{#if movie.content_rating}
							<span
								class="rounded border border-white/20 px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-white/50"
								>{movie.content_rating}</span
							>
						{/if}
						<span class="text-[11px] text-white/50">{movie.genre}</span>
						{#if movie.languages?.length}
							<span class="text-white/25">·</span>
							<span class="text-[11px] text-white/50">{movie.languages.join(', ')}</span>
						{/if}
					</div>
					<div class="mt-2 flex flex-wrap items-center gap-1.5">
						{#if movie.trailer_url}
							<a
								href={movie.trailer_url}
								target="_blank"
								rel="noopener noreferrer"
								class="flex items-center gap-1 rounded-md bg-[#e52020]/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white transition-opacity hover:opacity-85"
							>
								<svg class="h-2 w-2" viewBox="0 0 24 24" fill="currentColor"
									><path d="M8 5v14l11-7z" /></svg
								>
								Trailer
							</a>
						{/if}
						{#each movie.ottLogos as ott}
							<div
								class="flex items-center gap-1 rounded-md border border-white/10 bg-white/10 px-1.5 py-1"
							>
								<img
									src="/{ott}.png"
									alt={ott}
									loading="lazy"
									decoding="async"
									class="h-3 w-3 object-contain"
								/>
								<span class="text-[9px] capitalize text-white/60">{ott}</span>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>

		<!-- Scrollable body -->
		<div class="modal-content min-h-0 flex-1 overflow-y-auto">
			<div class="px-5 py-4 sm:px-6 space-y-4">
				<!-- Dates timeline -->
				<div class="flex items-start gap-2">
					<!-- Theatrical card -->
					<div class="flex-1 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
						<p class="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#32324a]">
							🎬 Theatrical
						</p>

						<p class="mt-1.5 text-sm font-black tabular-nums text-[#7070a0]">
							{formatDate(movie.release_date)}
						</p>
					</div>

					<!-- Timeline connector -->
					<div class="flex flex-col items-center pt-4 shrink-0">
						<div class="h-1.5 w-1.5 rounded-full bg-[#32324a]"></div>
						<div class="h-px w-8 bg-gradient-to-r from-[#32324a] to-[#6e520e]"></div>
						<div class="h-1.5 w-1.5 rounded-full bg-[#e8a145]"></div>
					</div>

					<!-- OTT card -->
					<div class="flex-1 rounded-xl border border-[#e8a145]/20 bg-[#1a1208]/60 px-3.5 py-3">
						<p class="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#6e520e]">
							📺 OTT Release
						</p>
						<p class="mt-1.5 text-sm font-black tabular-nums text-[#e8a145]">
							{formatDate(movie.ott_release_date)}
						</p>
					</div>
				</div>
				<!-- Description -->
				<p class="border-l-2 border-[#e8a145]/50 pl-3 text-[13px] leading-relaxed text-[#6a6a82]">
					{movie.description}
				</p>

				<!-- Crew & cast -->
				<div
					class="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.04]"
				>
					{#each [{ dot: '#7070a0', label: 'Director', value: movie.director }, { dot: '#5a8a6a', label: 'Music', value: movie.music_director }, { dot: '#e8a145', label: 'Actor', value: movie.cast.actor }, { dot: '#c47ab0', label: 'Actress', value: movie.cast.actress }] as cell}
						<div class="flex items-center gap-2.5 bg-[#0d0d14] px-3.5 py-2.5">
							<span class="mt-px h-1.5 w-1.5 shrink-0 rounded-full" style="background:{cell.dot}"
							></span>
							<div class="min-w-0">
								<p class="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#32324a]">
									{cell.label}
								</p>
								<p class="truncate text-[12px] font-medium text-[#9090b0]">{cell.value}</p>
							</div>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.modal-shell {
		will-change: transform, opacity, filter;
	}

	.modal-content {
		animation: modal-settle 420ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	:global(.movie-swiper .swiper-pagination-bullets) {
		bottom: 0.75rem;
	}

	:global(.movie-swiper .swiper-pagination-bullet) {
		height: 0.45rem;
		width: 0.45rem;
		margin: 0 0.18rem;
		background: rgba(255, 255, 255, 0.35);
		opacity: 1;
		transition: all 220ms ease;
	}

	:global(.movie-swiper .swiper-pagination-bullet-active) {
		width: 1.1rem;
		border-radius: 999px;
		background: #e8a145;
	}

	@keyframes modal-settle {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
</style>
