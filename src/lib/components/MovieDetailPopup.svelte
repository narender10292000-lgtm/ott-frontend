<script lang="ts">
	import { onMount } from 'svelte';
	import { cubicIn, cubicOut, quintOut } from 'svelte/easing';
	import TrailerPlayer from './TrailerPlayer.svelte';
	import Barcode from './Barcode.svelte';
	import PlatformLogo from './PlatformLogo.svelte';
	import {
		daysBetween,
		formatDate,
		getPlatformCode,
		getYear,
		getYouTubeId,
		type movie as MovieItem
	} from '$lib';

	// Movie details as a boarding pass: the trailer on top, then the trip from theatres to
	// streaming, the story and the credits. Prev/next step through the platform's movies.
	export let movie: MovieItem;
	export let ott: string | null = null;
	export let logoUrl: string | null | undefined = null;
	export let position = '';
	export let onclose: () => void;
	export let onprev: (() => void) | null = null;
	export let onnext: (() => void) | null = null;

	// Images are only shown once they load, so a broken link never takes space and then collapses.
	// The poster sits beside the title; the stills fill the wide frame on top, next to the trailer.
	let poster: string | null = null;
	let stills: string[] = [];
	let imageRequest = 0;
	// What the wide frame shows: 'trailer', or the index of a still.
	let media: 'trailer' | number = 'trailer';

	const whenLoaded = (src: string | undefined, onload: () => void) => {
		if (!src) return;
		const probe = new Image();
		probe.onload = onload;
		probe.src = src;
	};

	const loadImages = (item: MovieItem) => {
		const request = ++imageRequest;
		poster = null;
		stills = [];
		whenLoaded(item.images?.poster, () => {
			if (request === imageRequest) poster = item.images?.poster ?? null;
		});
		const candidates = [item.images?.still1, item.images?.still2];
		const loaded: (string | undefined)[] = [];
		candidates.forEach((src, index) =>
			whenLoaded(src, () => {
				if (request !== imageRequest) return;
				loaded[index] = src;
				stills = loaded.filter((still): still is string => Boolean(still));
			})
		);
	};

	$: year = getYear(movie.release_date);
	$: hasTrailer = Boolean(getYouTubeId(movie.trailer_url));
	$: loadImages(movie);
	$: media = getYouTubeId(movie.trailer_url) ? 'trailer' : 0; // reset on every movie
	$: still = typeof media === 'number' ? stills[media] : undefined;
	// Every image that loaded, poster first. Bigger screens show them all at once.
	$: gallery = [poster, ...stills].filter((src): src is string => Boolean(src));
	$: hasMedia = wide
		? hasTrailer || gallery.length > 0
		: (hasTrailer && media === 'trailer') || Boolean(still);

	// Phones pick one picture at a time from a film strip; wider screens lay them all out.
	let wide = false;
	onMount(() => {
		const query = window.matchMedia('(min-width: 640px)');
		wide = query.matches;
		const update = (event: MediaQueryListEvent) => (wide = event.matches);
		query.addEventListener('change', update);
		return () => query.removeEventListener('change', update);
	});
	$: mediaCount = stills.length + (hasTrailer ? 1 : 0);
	$: daysToStreaming = daysBetween(movie.release_date, movie.ott_release_date);
	$: credits = [
		{ label: 'Directed by', value: movie.director },
		{ label: 'Music by', value: movie.music_director },
		{ label: 'Starring', value: movie.cast?.actor },
		{ label: 'Starring', value: movie.cast?.actress }
	].filter((credit) => credit.value);

	const veil = (_node: Element, { duration = 260 } = {}) => ({
		duration,
		easing: cubicOut,
		css: (t: number) => `opacity: ${t};`
	});

	// Which way the last step went: 0 when the pass first opens, 1 for next, -1 for previous.
	let direction = 0;
	let scroller: HTMLDivElement | undefined;

	const startStep = (step: number) => {
		direction = step;
		scroller?.scrollTo({ top: 0 });
	};

	const goPrev = () => {
		if (!onprev) return;
		startStep(-1);
		onprev();
	};

	const goNext = () => {
		if (!onnext) return;
		startStep(1);
		onnext();
	};

	// On phones the pass slides up as a sheet when it opens, then slides in from the side when
	// stepping to the next or previous movie. On desktop it drops in with a slight tilt.
	const isPhone = () => window.matchMedia('(max-width: 639px)').matches;

	// Ease-out with a slight overshoot, so a dealt ticket settles into place.
	const settle = (t: number) => {
		const c = 1.2;
		return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
	};

	// Opening: slides up as a sheet on phones; drops in with a slight tilt on desktop.
	// Stepping on phones: the new ticket is dealt in from the side it comes from, tilted,
	// and straightens as it lands.
	const pass = (_node: Element, { step = 0 } = {}) => {
		if (!isPhone())
			return {
				duration: 560,
				easing: quintOut,
				css: (t: number, u: number) =>
					`opacity: ${t}; transform: translateY(${u * 40}px) rotate(${u * -2}deg);`
			};
		if (!step)
			return {
				duration: 560,
				easing: quintOut,
				css: (_t: number, u: number) => `transform: translateY(${u * 100}%);`
			};
		return {
			duration: 620,
			easing: settle,
			css: (t: number, u: number) =>
				`transform-origin: 50% 100%;
				transform: translateX(${u * step * 110}%) translateY(${u * 24}px) rotate(${u * step * 9}deg) scale(${0.94 + 0.06 * t});
				opacity: ${Math.min(1, 0.3 + t * 1.4)};`
		};
	};

	// Stepping on phones: the old ticket is flicked away the other way, shrinking and fading,
	// while the new one comes in. Nothing on desktop or when closing.
	const passOut = (_node: Element, { step = 0 } = {}) => {
		if (!step || !isPhone()) return { duration: 0 };
		return {
			duration: 380,
			easing: cubicIn,
			css: (t: number, u: number) =>
				`transform-origin: 50% 100%;
				transform: translateX(${-u * step * 45}%) translateY(${u * 30}px) rotate(${-u * step * 7}deg) scale(${1 - u * 0.1});
				opacity: ${t};
				pointer-events: none;`
		};
	};

	const focusOnMount = (node: HTMLElement) => node.focus({ preventScroll: true });

	const onKeydown = (event: KeyboardEvent) => {
		if (event.key === 'Escape') onclose();
		else if (event.key === 'ArrowLeft') goPrev();
		else if (event.key === 'ArrowRight') goNext();
	};
</script>

<svelte:window onkeydown={onKeydown} />

<div
	transition:veil
	class="fixed inset-0 z-50 flex flex-col bg-canvas/85 backdrop-blur-sm"
	role="presentation"
	onclick={(e) => {
		if (e.target === e.currentTarget) onclose();
	}}
>
	<!-- desktop controls -->
	<div
		class="hidden items-center justify-between px-8 py-5 font-mono text-label font-semibold uppercase tracking-[0.12em] text-ink-muted sm:flex"
	>
		<button
			type="button"
			class="hover:text-ink disabled:opacity-30"
			disabled={!onprev}
			onclick={goPrev}
		>
			← Prev ticket
		</button>
		<span>{position}</span>
		<button
			type="button"
			class="hover:text-ink disabled:opacity-30"
			disabled={!onnext}
			onclick={goNext}
		>
			Next ticket →
		</button>
	</div>

	<div
		bind:this={scroller}
		class="mt-auto min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain pt-12 sm:my-auto sm:px-8 sm:pb-12 sm:pt-4"
		role="presentation"
		onclick={(e) => {
			if (e.target === e.currentTarget) onclose();
		}}
	>
		<!-- one grid cell, so the outgoing and incoming tickets overlap while they animate;
		     bottom-aligned so the sheet does not jump when the old ticket is removed -->
		<div class="grid items-end">
			{#key movie.id}
				<div
					in:pass={{ step: direction }}
					out:passOut={{ step: direction }}
					class="relative mx-auto w-full max-w-[58rem] text-on-paper [grid-area:1/1]"
					role="dialog"
					aria-modal="true"
					aria-labelledby="pass-title"
				>
					<!-- top: trailer or image, title, rating -->
					<div class="rounded-t-pass bg-paper p-2.5 sm:p-3.5">
						<button
							type="button"
							aria-label="Close"
							class="absolute right-4 top-4 z-40 flex h-9 items-center gap-1.5 rounded-full bg-on-paper/80 px-3 text-small font-semibold text-paper backdrop-blur hover:bg-on-paper sm:right-6 sm:top-6"
							use:focusOnMount
							onclick={onclose}
						>
							<svg
								class="h-3.5 w-3.5"
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
							>
								<path d="M4 4l8 8M12 4l-8 8" stroke-linecap="round" />
							</svg>
							<span class="hidden sm:inline">Close</span>
						</button>

						{#if wide}
							{#if hasTrailer}
								<TrailerPlayer trailerUrl={movie.trailer_url} title={movie.title} />
							{/if}
							{#if gallery.length && hasTrailer}
								<!-- under a trailer: the pictures roll past like a reel, pausing on hover -->
								<div class="reel mt-2.5 overflow-hidden rounded-xl" aria-label="Poster and stills">
									<div class="reel-track flex w-max gap-2.5">
										{#each [...gallery, ...gallery, ...gallery, ...gallery] as src, index (index)}
											<img
												{src}
												alt={index < gallery.length ? `${movie.title} picture ${index + 1}` : ''}
												aria-hidden={index >= gallery.length}
												class="h-32 rounded-lg object-cover {src === poster
													? 'aspect-[2/3]'
													: 'aspect-video'}"
											/>
										{/each}
									</div>
								</div>
							{:else if gallery.length}
								<!-- no trailer: every picture at once, poster first -->
								<div class="flex h-[17rem] gap-2.5">
									{#each gallery as src (src)}
										<img
											{src}
											alt="{movie.title} {src === poster ? 'poster' : 'still'}"
											class="fade-in h-full rounded-xl object-cover {src === poster
												? 'aspect-[2/3] shrink-0'
												: 'min-w-0 flex-1'}"
										/>
									{/each}
								</div>
							{/if}
						{:else}
							{#if hasTrailer && media === 'trailer'}
								<TrailerPlayer trailerUrl={movie.trailer_url} title={movie.title} />
							{:else if still}
								{#key still}
									<img
										src={still}
										alt="{movie.title} still"
										class="fade-in aspect-video w-full rounded-xl bg-on-paper object-cover sm:aspect-[2.2/1]"
									/>
								{/key}
							{/if}

							<!-- film strip: the trailer and each still, picked into the frame above -->
							{#if mediaCount > 1}
								<div
									class="no-scrollbar mt-1.5 flex gap-2 overflow-x-auto p-1 sm:mt-2"
									role="group"
									aria-label="Trailer and stills"
								>
									{#if hasTrailer}
										<button
											type="button"
											class="frame"
											aria-pressed={media === 'trailer'}
											onclick={() => (media = 'trailer')}
										>
											<img
												src="https://i.ytimg.com/vi/{getYouTubeId(movie.trailer_url)}/mqdefault.jpg"
												alt=""
											/>
											<span class="frame-label">▶ Trailer</span>
										</button>
									{/if}
									{#each stills as src, index (src)}
										<button
											type="button"
											class="frame"
											aria-pressed={media === index}
											aria-label="Still {index + 1}"
											onclick={() => (media = index)}
										>
											<img {src} alt="" />
											<span class="frame-label">Still {String(index + 1).padStart(2, '0')}</span>
										</button>
									{/each}
								</div>
							{/if}
						{/if}

						<div
							class="flex items-end justify-between gap-5 px-2.5 pb-5 sm:px-4 sm:pb-6 {hasMedia
								? 'pt-5 sm:pt-6'
								: 'pt-14 sm:pt-8'}"
						>
							{#if poster && !wide}
								<img
									src={poster}
									alt="{movie.title} poster"
									class="poster fade-in w-[4.5rem] shrink-0 self-start rounded-md object-cover sm:w-28"
								/>
							{/if}
							<div class="mr-auto min-w-0">
								<p class="ticket-label text-paper-muted">
									Admit one{ott ? ` · ${ott}` : ''}{position ? ` · ${position}` : ''}
								</p>
								<h2 id="pass-title" class="mt-2.5 font-display text-display font-extrabold">
									{movie.title}
								</h2>
								<p class="mt-3 text-small text-on-paper/60">
									{[
										year,
										movie.content_rating && `Rated ${movie.content_rating}`,
										movie.languages?.join(', ')
									]
										.filter(Boolean)
										.join(' · ')}
								</p>
								{#if movie.tags?.length}
									<div class="mt-3 flex flex-wrap gap-1.5">
										{#each movie.tags as tag (tag)}
											<span class="stamp">{tag}</span>
										{/each}
									</div>
								{/if}
							</div>
							{#if movie.rating}
								<div class="shrink-0 text-right">
									<p class="ticket-label text-paper-muted">Rating</p>
									<p
										class="font-display text-[2.75rem] font-extrabold leading-none tracking-[-0.05em] sm:text-[4.25rem]"
									>
										{movie.rating}
									</p>
								</div>
							{/if}
						</div>
					</div>

					<!-- tear line -->
					<div class="tear relative h-6 bg-paper" aria-hidden="true">
						<div
							class="absolute inset-x-6 top-[11px] border-t-2 border-dashed border-paper-line"
						></div>
					</div>

					<!-- the trip: theatres -> streaming -->
					<div
						class="grid grid-cols-[1fr_auto_1fr] items-center gap-3 bg-paper px-5 pb-4 pt-2 sm:gap-6 sm:px-8"
					>
						<div>
							<p class="ticket-label text-paper-muted">
								From<span class="hidden sm:inline"> · Theatres</span>
							</p>
							<p
								class="mt-1.5 font-display text-[2rem] font-extrabold leading-none tracking-[-0.04em] sm:text-[2.75rem]"
							>
								THR
							</p>
							<p class="mt-1.5 text-small font-semibold">{formatDate(movie.release_date) || '–'}</p>
						</div>
						<div class="text-center">
							{#if daysToStreaming !== null && daysToStreaming >= 0}
								<p class="font-mono text-label font-semibold tracking-[0.08em]">
									{daysToStreaming} DAYS
								</p>
							{/if}
							<p class="mt-1 tracking-[0.3em] sm:tracking-[0.5em]" aria-hidden="true">- - - ▶</p>
						</div>
						<div class="text-right">
							<p class="ticket-label text-paper-muted">
								To<span class="hidden sm:inline"> · Streaming</span>
							</p>
							<p
								class="mt-1.5 font-display text-[2rem] font-extrabold leading-none tracking-[-0.04em] sm:text-[2.75rem]"
							>
								{getPlatformCode(ott)}
							</p>
							<p class="mt-1.5 text-small font-semibold">
								{formatDate(movie.ott_release_date) || '–'}
							</p>
						</div>
					</div>

					<!-- story, credits, barcode -->
					<div
						class="grid gap-6 rounded-b-pass border-t border-paper-line/70 bg-paper px-5 pb-8 pt-5 sm:grid-cols-[1.15fr_1fr_auto] sm:gap-9 sm:px-8 sm:pb-8"
					>
						<div>
							{#if ott}
								<p class="mb-3 flex items-center gap-2 text-small font-semibold">
									<PlatformLogo name={ott} {logoUrl} class="h-6 w-6" />
									Streaming on {ott}
								</p>
							{/if}
							<p class="text-body text-on-paper/75">{movie.description}</p>
						</div>
						{#if credits.length}
							<dl class="grid grid-cols-2 content-start gap-x-5 gap-y-4">
								{#each credits as credit, index (index)}
									<div class="min-w-0">
										<dt class="ticket-label text-paper-muted">{credit.label}</dt>
										<dd class="mt-1 font-semibold">{credit.value}</dd>
									</div>
								{/each}
							</dl>
						{/if}
						<div class="hidden flex-col items-end justify-between gap-3 sm:flex">
							<Barcode seed={movie.id} bars={36} height={64} />
							<span class="ticket-label text-paper-muted">{movie.id.slice(0, 8)}</span>
						</div>
					</div>

					<!-- phone controls -->
					<div
						class="flex justify-between bg-canvas px-5 py-4 font-mono text-label font-semibold uppercase tracking-[0.12em] text-ink-muted sm:hidden"
					>
						<button type="button" disabled={!onprev} class="disabled:opacity-30" onclick={goPrev}
							>← Prev</button
						>
						<span>{position}</span>
						<button type="button" disabled={!onnext} class="disabled:opacity-30" onclick={goNext}
							>Next →</button
						>
					</div>
				</div>
			{/key}
		</div>
	</div>
</div>

<style>
	/* a film-strip frame: dark, sprocket-edged, the picked one on full opacity with a solid edge */
	.frame {
		position: relative;
		flex: none;
		width: 7.5rem;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border-radius: 0.5rem;
		background: rgb(var(--color-on-paper));
		outline: 2px solid transparent;
		outline-offset: 2px;
		opacity: 0.55;
		transition:
			opacity 200ms ease,
			outline-color 200ms ease;
	}
	.frame:hover,
	.frame[aria-pressed='true'] {
		opacity: 1;
	}
	.frame[aria-pressed='true'] {
		outline-color: rgb(var(--color-on-paper));
	}
	.frame img {
		height: 100%;
		width: 100%;
		object-fit: cover;
	}
	.frame-label {
		position: absolute;
		inset: auto 0 0 0;
		padding: 0.75rem 0.4rem 0.25rem;
		background: linear-gradient(transparent, rgb(0 0 0 / 0.75));
		color: white;
		font-family: var(--font-mono);
		font-size: 0.5625rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-align: left;
		text-transform: uppercase;
	}
	@media (min-width: 640px) {
		.frame {
			width: 9.5rem;
		}
	}
	/* the poster sits on the pass like a photo clipped to a ticket */
	.poster {
		aspect-ratio: 2 / 3;
		transform: rotate(-2deg);
		box-shadow:
			0 0 0 3px rgb(var(--color-paper)),
			0 0 0 4px rgb(var(--color-paper-line)),
			0 12px 24px -10px rgb(0 0 0 / 0.5);
	}

	/* the reel: four copies of the pictures slide left by half, so the loop never shows a seam */
	.reel-track {
		animation: reel 40s linear infinite;
	}
	.reel:hover .reel-track {
		animation-play-state: paused;
	}
	@keyframes reel {
		to {
			transform: translateX(-50%);
		}
	}

	.fade-in {
		animation: fade-in 400ms var(--ease-out);
	}
	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}
	.tear {
		background:
			radial-gradient(circle at 0 50%, rgb(var(--color-canvas)) 12px, transparent 13px),
			radial-gradient(circle at 100% 50%, rgb(var(--color-canvas)) 12px, transparent 13px),
			rgb(var(--color-paper));
	}
</style>
