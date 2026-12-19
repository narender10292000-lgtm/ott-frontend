<script lang="ts">
	import { onMount } from 'svelte';
	import { cubicIn, cubicOut, quintOut } from 'svelte/easing';
	import TrailerPlayer from './TrailerPlayer.svelte';
	import Barcode from './Barcode.svelte';
	import PlatformLogo from './PlatformLogo.svelte';
	import {
		daysBetween,
		formatCertificate,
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
	// Admin previews: no prev/next ticket controls, and don't take focus away from the form.
	export let preview = false;

	// Images are only shown once they load, so a broken link never takes space and then collapses.
	let poster: string | null = null;
	let stills: string[] = [];
	// Width / height of each loaded picture, to decide how it fits the frame.
	let ratios: Record<string, number> = {};
	let imageRequest = 0;

	const whenLoaded = (src: string | undefined, onload: (ratio: number) => void) => {
		if (!src) return;
		const probe = new Image();
		probe.onload = () => onload(probe.naturalWidth / (probe.naturalHeight || 1));
		probe.src = src;
	};

	const loadImages = (item: MovieItem) => {
		const request = ++imageRequest;
		poster = null;
		stills = [];
		ratios = {};
		const remember = (src: string, ratio: number) => (ratios = { ...ratios, [src]: ratio });
		whenLoaded(item.images?.poster, (ratio) => {
			if (request !== imageRequest || !item.images?.poster) return;
			remember(item.images.poster, ratio);
			poster = item.images.poster;
		});
		const loaded: (string | undefined)[] = [];
		(item.images?.pictures ?? []).forEach((src, index) =>
			whenLoaded(src, (ratio) => {
				if (request !== imageRequest || !src) return;
				remember(src, ratio);
				loaded[index] = src;
				stills = loaded.filter((still): still is string => Boolean(still));
			})
		);
	};

	// A picture fills the phone frame when it is roughly as tall as it is wide, or taller;
	// a wide one is shown whole over a blurred copy of itself, so nothing is cut off.
	const fillsFrame = (src: string) => (ratios[src] ?? 1) < 1.2;

	$: year = getYear(movie.release_date);
	$: hasTrailer = Boolean(getYouTubeId(movie.trailer_url));
	$: loadImages(movie);
	// Every picture that loaded, poster first.
	$: gallery = [poster, ...stills].filter((src): src is string => Boolean(src));

	// Phones: the top of the ticket is a swipe area of pictures, and "Play trailer" turns it
	// into the player. Wider screens show every picture side by side.
	let wide = false;
	onMount(() => {
		const query = window.matchMedia('(min-width: 640px)');
		wide = query.matches;
		const update = (event: MediaQueryListEvent) => (wide = event.matches);
		query.addEventListener('change', update);
		return () => query.removeEventListener('change', update);
	});

	let playing = false;
	let slide = 0;
	let slider: HTMLDivElement | undefined;
	const resetForMovie = (_item: MovieItem) => {
		playing = false;
		slide = 0;
		slider?.scrollTo({ left: 0 });
	};
	$: resetForMovie(movie);
	const onSlide = () => {
		if (slider) slide = Math.round(slider.scrollLeft / (slider.clientWidth || 1));
	};

	$: titleOnPicture = !wide && !playing && gallery.length > 0;
	$: hasMedia = playing || gallery.length > 0;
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

	const focusOnMount = (node: HTMLElement) => {
		if (!preview) node.focus({ preventScroll: true });
	};

	const onKeydown = (event: KeyboardEvent) => {
		if (event.key === 'Escape') {
			if (playing) playing = false;
			else onclose();
		} else if (event.key === 'ArrowLeft') goPrev();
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
	{#if !preview}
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
	{/if}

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
					<div
						class="rounded-t-pass bg-paper {wide
							? hasMedia
								? 'p-3.5'
								: ''
							: hasMedia
								? 'overflow-hidden'
								: 'p-2.5'}"
					>
						<button
							type="button"
							aria-label={playing ? 'Close trailer' : 'Close'}
							class="absolute right-4 top-4 z-40 flex h-9 items-center gap-1.5 rounded-full bg-on-paper/80 px-3 text-small font-semibold text-paper backdrop-blur hover:bg-on-paper sm:right-6 sm:top-6"
							use:focusOnMount
							onclick={() => (playing ? (playing = false) : onclose())}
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
							<span class="{playing ? '' : 'hidden'} sm:inline"
								>{playing ? 'Close trailer' : 'Close'}</span
							>
						</button>

						{#if playing}
							<!-- the picture area turns into the player; the ✕ above closes it -->
							<div class="relative bg-on-paper pb-3 pt-16 sm:rounded-xl sm:p-3 sm:pt-16">
								<TrailerPlayer
									trailerUrl={movie.trailer_url}
									title={movie.title}
									autostart
									onended={() => (playing = false)}
								/>
							</div>
						{:else if wide && gallery.length}
							<!-- bigger screens: every picture side by side at one height, each in its own shape,
							     so nothing is cropped whatever its size -->
							<div class="flex max-h-[24rem] gap-2.5">
								{#each gallery as src (src)}
									<img
										{src}
										alt="{movie.title} {src === poster ? 'poster' : 'picture'}"
										class="fade-in min-w-0 rounded-xl bg-on-paper object-cover"
										style="flex: {ratios[src] ?? 1} 1 0%; aspect-ratio: {ratios[src] ?? 1}"
									/>
								{/each}
							</div>
						{:else if gallery.length}
							<!-- phones: swipe through the poster and stills; the title sits on every picture -->
							<div class="relative h-[22rem]">
								<div
									bind:this={slider}
									onscroll={onSlide}
									class="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
								>
									{#each gallery as src (src)}
										<div
											class="relative h-full w-full shrink-0 snap-center overflow-hidden bg-on-paper"
										>
											{#if fillsFrame(src)}
												<img
													{src}
													alt="{movie.title} {src === poster ? 'poster' : 'picture'}"
													class="fade-in h-full w-full object-cover object-[50%_20%]"
												/>
											{:else}
												<img
													{src}
													alt=""
													aria-hidden="true"
													class="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl"
												/>
												<img
													{src}
													alt="{movie.title} picture"
													class="fade-in relative h-full w-full object-contain pb-20"
												/>
											{/if}
										</div>
									{/each}
								</div>
								<div
									class="pointer-events-none absolute inset-x-0 -bottom-px top-0 bg-gradient-to-b from-transparent from-[62%] via-paper/60 via-[82%] to-paper"
								></div>
								<div class="pointer-events-none absolute inset-x-5 bottom-2">
									<p class="ticket-label text-on-paper/70">Admit one{ott ? ` · ${ott}` : ''}</p>
									<h2 id="pass-title" class="mt-1.5 font-display text-display font-extrabold">
										{movie.title}
									</h2>
									{#if gallery.length > 1}
										<div class="mt-3 flex justify-center gap-1.5" aria-hidden="true">
											{#each gallery as src, index (src)}
												<span
													class="h-1.5 rounded-full bg-on-paper transition-all duration-300 {index ===
													slide
														? 'w-[18px]'
														: 'w-1.5 opacity-40'}"
												></span>
											{/each}
										</div>
									{/if}
								</div>
							</div>
						{/if}

						{#if !wide}
							<div
								class="flex items-end justify-between gap-5 pb-5 sm:px-4 sm:pb-6 {!wide && hasMedia
									? 'px-5'
									: 'px-2.5'} {titleOnPicture
									? 'pt-3'
									: hasMedia
										? 'pt-5 sm:pt-6'
										: 'pt-14 sm:pt-8'}"
							>
								<div class="mr-auto min-w-0">
									{#if !titleOnPicture}
										<p class="ticket-label text-paper-muted">
											Admit one{ott ? ` · ${ott}` : ''}{position ? ` · ${position}` : ''}
										</p>
										<h2 id="pass-title" class="mt-2.5 font-display text-display font-extrabold">
											{movie.title}
										</h2>
									{/if}
									<p class="text-small text-on-paper/60 {titleOnPicture ? '' : 'mt-3'}">
										{[
											year,
											movie.content_rating && `Rated ${formatCertificate(movie.content_rating)}`,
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
									{#if hasTrailer && !playing}
										<button
											type="button"
											class="mt-4 inline-flex items-center gap-2 rounded-full bg-on-paper py-2 pl-2 pr-4 text-small font-semibold text-paper transition-transform active:scale-95"
											onclick={() => (playing = true)}
										>
											<span
												class="flex h-6 w-6 items-center justify-center rounded-full bg-paper text-on-paper"
											>
												<svg class="ml-0.5 h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor"
													><path d="M8 5v14l11-7z" /></svg
												>
											</span>
											Play trailer
										</button>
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
						{/if}
					</div>

					{#if !wide}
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
								<p class="mt-1.5 text-small font-semibold">
									{formatDate(movie.release_date) || '–'}
								</p>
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
								{#if ott}
									<PlatformLogo
										name={ott}
										{logoUrl}
										class="ml-auto mt-1.5 h-10 w-10 shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)]"
									/>
								{:else}
									<p
										class="mt-1.5 font-display text-[2rem] font-extrabold leading-none tracking-[-0.04em]"
									>
										{getPlatformCode(ott)}
									</p>
								{/if}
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
					{:else}
						<!-- bigger screens: the details on the left, a stub on the right, split by a tear line -->
						<div class="-mt-px flex rounded-b-pass bg-paper {hasMedia ? '' : 'rounded-t-pass'}">
							<div class="min-w-0 flex-1 px-8 pb-8 pt-5">
								<p class="ticket-label text-paper-muted">
									Admit one{ott ? ` · ${ott}` : ''}{position ? ` · ${position}` : ''}
								</p>
								<h2 id="pass-title" class="mt-2.5 font-display text-display font-extrabold">
									{movie.title}
								</h2>
								<p class="mt-3 text-small text-on-paper/60">
									{[
										year,
										movie.content_rating && `Rated ${formatCertificate(movie.content_rating)}`,
										movie.languages?.join(', ')
									]
										.filter(Boolean)
										.join(' · ')}
								</p>
								<div class="mt-4 flex flex-wrap items-center gap-3">
									{#if hasTrailer && !playing}
										<button
											type="button"
											class="inline-flex items-center gap-2 rounded-full bg-on-paper py-2 pl-2 pr-4 text-small font-semibold text-paper transition-transform active:scale-95"
											onclick={() => (playing = true)}
										>
											<span
												class="flex h-6 w-6 items-center justify-center rounded-full bg-paper text-on-paper"
											>
												<svg class="ml-0.5 h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor"
													><path d="M8 5v14l11-7z" /></svg
												>
											</span>
											Play trailer
										</button>
									{/if}
									{#each movie.tags ?? [] as tag (tag)}
										<span class="stamp">{tag}</span>
									{/each}
								</div>
								<p class="mt-6 max-w-[36rem] text-body text-on-paper/75">{movie.description}</p>
								{#if credits.length}
									<dl
										class="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-paper-line/70 pt-5 lg:grid-cols-4"
									>
										{#each credits as credit, index (index)}
											<div class="min-w-0">
												<dt class="ticket-label text-paper-muted">{credit.label}</dt>
												<dd class="mt-1 font-semibold">{credit.value}</dd>
											</div>
										{/each}
									</dl>
								{/if}
							</div>

							<!-- the stub: rating, the trip from theatres to streaming, the barcode -->
							<div
								class="relative flex w-[15rem] shrink-0 flex-col border-l-2 border-dashed border-paper-line pb-7 pl-7 pr-14 pt-5"
							>
								<!-- half-circle punches where the tear line meets the ticket's edge -->
								{#if !hasMedia}
									<span
										class="absolute -left-[11px] top-0 h-2.5 w-5 rounded-b-full bg-canvas"
										aria-hidden="true"
									></span>
								{/if}
								<span
									class="absolute -left-[11px] bottom-0 h-2.5 w-5 rounded-t-full bg-canvas"
									aria-hidden="true"
								></span>
								{#if movie.rating}
									<p class="ticket-label text-paper-muted">Rating</p>
									<p
										class="font-display text-[4rem] font-extrabold leading-none tracking-[-0.05em]"
									>
										{movie.rating}
									</p>
								{/if}
								<div class="mt-6 border-t border-paper-line/70 pt-4">
									<p class="ticket-label text-paper-muted">From · Theatres</p>
									<p
										class="mt-1 font-display text-[1.75rem] font-extrabold leading-none tracking-[-0.04em]"
									>
										THR
									</p>
									<p class="mt-1 text-small font-semibold">
										{formatDate(movie.release_date) || '–'}
									</p>
									{#if daysToStreaming !== null && daysToStreaming >= 0}
										<p class="my-2.5 font-mono text-label font-semibold tracking-[0.08em]">
											<span aria-hidden="true">▼ </span>{daysToStreaming} DAYS
										</p>
									{/if}
									<p class="ticket-label text-paper-muted">To · Streaming</p>
									{#if ott}
										<PlatformLogo
											name={ott}
											{logoUrl}
											class="mt-1.5 h-11 w-11 shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)]"
										/>
									{:else}
										<p
											class="mt-1 font-display text-[1.75rem] font-extrabold leading-none tracking-[-0.04em]"
										>
											{getPlatformCode(ott)}
										</p>
									{/if}
									<p class="mt-1 text-small font-semibold">
										{formatDate(movie.ott_release_date) || '–'}
									</p>
								</div>
								<!-- the barcode runs down the outer edge of the stub, like a real ticket -->
								<div
									class="absolute inset-y-6 right-4 flex flex-col items-center justify-center gap-3"
								>
									<Barcode seed={movie.id} bars={44} height={22} vertical />
									<span class="ticket-label text-paper-muted [writing-mode:vertical-rl]"
										>{movie.id.slice(0, 8)}</span
									>
								</div>
							</div>
						</div>
					{/if}

					<!-- phone controls -->
					{#if !preview}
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
					{/if}
				</div>
			{/key}
		</div>
	</div>
</div>

<style>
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
