<script lang="ts">
	import { cubicOut, quintOut } from 'svelte/easing';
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

	// The first poster/still that actually loads. It is only shown once loaded, so a broken
	// image never takes space and then collapses.
	let image: string | null = null;
	let imageRequest = 0;

	const findLoadedImage = (candidates: (string | undefined)[]) => {
		const request = ++imageRequest;
		image = null;
		const tryNext = (index: number) => {
			const src = candidates[index];
			if (request !== imageRequest || index >= candidates.length) return;
			if (!src) return tryNext(index + 1);
			const probe = new Image();
			probe.onload = () => {
				if (request === imageRequest) image = src;
			};
			probe.onerror = () => tryNext(index + 1);
			probe.src = src;
		};
		tryNext(0);
	};

	$: year = getYear(movie.release_date);
	$: hasTrailer = Boolean(getYouTubeId(movie.trailer_url));
	$: if (!hasTrailer)
		findLoadedImage([movie.images?.poster, movie.images?.still1, movie.images?.still2]);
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
	const pass = (_node: Element, { duration = 560, step = 0 } = {}) => {
		const isPhone = window.matchMedia('(max-width: 639px)').matches;
		return {
			duration: isPhone && step ? 420 : duration,
			easing: quintOut,
			css: (t: number, u: number) => {
				if (!isPhone)
					return `opacity: ${t}; transform: translateY(${u * 40}px) rotate(${u * -2}deg);`;
				if (step) return `opacity: ${0.4 + 0.6 * t}; transform: translateX(${u * step * 100}%);`;
				return `transform: translateY(${u * 100}%);`;
			}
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
		{#key movie.id}
			<div
				in:pass={{ step: direction }}
				class="relative mx-auto w-full max-w-[58rem] text-on-paper"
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

					{#if hasTrailer}
						<TrailerPlayer trailerUrl={movie.trailer_url} title={movie.title} />
					{:else if image}
						<img
							src={image}
							alt="{movie.title} still"
							class="fade-in aspect-[2.4/1] w-full rounded-xl object-cover"
						/>
					{/if}

					<div
						class="flex items-end justify-between gap-5 px-2.5 pb-5 sm:px-4 sm:pb-6 {hasTrailer ||
						image
							? 'pt-5 sm:pt-6'
							: 'pt-14 sm:pt-8'}"
					>
						<div class="min-w-0">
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
