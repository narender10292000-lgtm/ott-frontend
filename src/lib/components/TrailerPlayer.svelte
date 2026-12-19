<script module lang="ts">
	type YouTubePlayer = {
		playVideo: () => void;
		pauseVideo: () => void;
		getCurrentTime: () => number;
		mute: () => void;
		unMute: () => void;
		destroy: () => void;
	};
	type YouTubeApi = {
		Player: new (
			element: HTMLElement,
			options: {
				host: string;
				videoId: string;
				width: string;
				height: string;
				playerVars: Record<string, number>;
				events: { onStateChange: (event: { data: number }) => void };
			}
		) => YouTubePlayer;
	};
	type YouTubeWindow = Window & { YT?: YouTubeApi; onYouTubeIframeAPIReady?: () => void };

	const PLAYER_ENDED = 0;
	const PLAYER_PLAYING = 1;
	const PLAYER_PAUSED = 2;

	let apiPromise: Promise<YouTubeApi> | null = null;

	// Loads the YouTube IFrame API once, so the trailer can be driven by our own controls.
	const loadYouTubeApi = (): Promise<YouTubeApi> => {
		const ytWindow = window as YouTubeWindow;
		if (ytWindow.YT?.Player) return Promise.resolve(ytWindow.YT);

		apiPromise ??= new Promise((resolve) => {
			const previousReady = ytWindow.onYouTubeIframeAPIReady;
			ytWindow.onYouTubeIframeAPIReady = () => {
				previousReady?.();
				if (ytWindow.YT) resolve(ytWindow.YT);
			};
			const script = document.createElement('script');
			script.src = 'https://www.youtube.com/iframe_api';
			document.head.appendChild(script);
		});
		return apiPromise;
	};
</script>

<script lang="ts">
	import { onDestroy, onMount, tick } from 'svelte';
	import { getYouTubeId } from '$lib';

	let {
		trailerUrl,
		title,
		autostart = false,
		onended
	}: {
		trailerUrl: string | null;
		title: string;
		/** Start playing as soon as the player appears, instead of waiting for a click. */
		autostart?: boolean;
		/** Called when the trailer finishes. */
		onended?: () => void;
	} = $props();

	const videoId = $derived(getYouTubeId(trailerUrl));
	const thumbnail = $derived(`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`);

	let isStarted = $state(false);
	// True until the trailer itself plays; covers YouTube's loading and ad screens ("More videos").
	let isLoading = $state(false);
	let isPaused = $state(false);
	let isMuted = $state(false);
	let playerFrame: HTMLDivElement | undefined = $state();
	let playerContainer: HTMLDivElement | undefined = $state();
	let player: YouTubePlayer | null = null;
	let startCheck: ReturnType<typeof setInterval> | null = null;

	const stopStartCheck = () => {
		if (startCheck) clearInterval(startCheck);
		startCheck = null;
	};

	// YouTube reports "playing" during its ads too, but the trailer's own time only moves
	// once the trailer itself plays, so the loading cover stays up until then.
	const waitForTrailerToPlay = () => {
		if (startCheck) return;
		startCheck = setInterval(() => {
			if ((player?.getCurrentTime() ?? 0) > 0.3) {
				stopStartCheck();
				isLoading = false;
				player?.unMute();
			}
		}, 250);
	};

	const resetPlayer = () => {
		stopStartCheck();
		player?.destroy();
		player = null;
		isStarted = false;
		isLoading = false;
		isPaused = false;
		isMuted = false;
	};

	const startTrailer = async () => {
		if (!videoId) return;
		isStarted = true;
		isLoading = true;
		const YT = await loadYouTubeApi();
		await tick();
		if (!playerContainer || !isStarted) return;

		// The API swaps this element for its iframe, so it lives outside Svelte's markup.
		const target = document.createElement('div');
		playerContainer.replaceChildren(target);

		player = new YT.Player(target, {
			host: 'https://www.youtube-nocookie.com',
			videoId,
			width: '100%',
			height: '100%',
			// YouTube's own controls stay hidden; ours below drive the player.
			// Starts muted so anything YouTube plays before the trailer stays silent behind our cover.
			playerVars: {
				autoplay: 1,
				mute: 1,
				controls: 0,
				disablekb: 1,
				fs: 0,
				rel: 0,
				iv_load_policy: 3,
				playsinline: 1
			},
			events: {
				onStateChange: ({ data }) => {
					if (data === PLAYER_ENDED) {
						resetPlayer();
						onended?.();
					} else if (data === PLAYER_PAUSED) isPaused = true;
					else if (data === PLAYER_PLAYING) {
						if (isLoading) waitForTrailerToPlay();
						isPaused = false;
					}
				}
			}
		});
	};

	const pauseTrailer = () => {
		// Show our cover first, so YouTube's pause screen ("More videos") is never visible.
		isPaused = true;
		player?.pauseVideo();
	};

	const resumeTrailer = () => {
		player?.playVideo();
		isPaused = false;
	};

	const toggleMute = () => {
		if (isMuted) player?.unMute();
		else player?.mute();
		isMuted = !isMuted;
	};

	const toggleFullscreen = () => {
		if (document.fullscreenElement) document.exitFullscreen();
		else playerFrame?.requestFullscreen();
	};

	onMount(() => {
		if (autostart) startTrailer();
	});
	onDestroy(resetPlayer);
</script>

{#if videoId}
	<!-- clip-path, not just overflow-hidden: some browsers let a playing iframe paint past a
	     rounded overflow-hidden box, which shows YouTube's title bar above the frame -->
	<div class="overflow-hidden rounded-xl bg-black [clip-path:inset(0_round_0.75rem)]">
		<div
			bind:this={playerFrame}
			class="group/player relative isolate aspect-video w-full overflow-hidden bg-black [clip-path:inset(0)]"
		>
			{#if isStarted}
				<!--
					The iframe never receives the pointer, and it is 50% taller than the frame: the video
					still fills the frame, while YouTube's title bar and "More videos" strip, drawn at the
					iframe's top and bottom edges, fall outside it and are clipped.
				-->
				<div
					bind:this={playerContainer}
					class="pointer-events-none absolute inset-x-0 top-[-25%] h-[150%] w-full"
				></div>

				{#if isLoading}
					<div class="absolute inset-0 z-30 bg-black" role="status" aria-live="polite">
						<img
							src={thumbnail}
							alt=""
							decoding="async"
							class="h-full w-full object-cover opacity-40"
						/>
						<div class="absolute inset-0 flex flex-col items-center justify-center gap-2">
							<span
								class="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white"
							></span>
							<span class="font-mono text-label uppercase tracking-[0.16em] text-white/60"
								>Loading trailer</span
							>
						</div>
					</div>
				{:else if !isPaused}
					<button
						type="button"
						aria-label={`Pause ${title} trailer`}
						class="absolute inset-0 z-10 h-full w-full cursor-pointer"
						onclick={pauseTrailer}
					></button>

					<div
						class="absolute bottom-2 right-2 z-20 flex gap-1.5 opacity-0 transition-opacity duration-300 group-hover/player:opacity-100"
					>
						<button
							type="button"
							aria-label={isMuted ? 'Unmute trailer' : 'Mute trailer'}
							class="flex h-7 items-center justify-center rounded-full border border-white/10 bg-black/60 px-2.5 text-[10px] font-medium text-white/80 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
							onclick={toggleMute}
						>
							{isMuted ? 'unmute' : 'mute'}
						</button>
						<button
							type="button"
							aria-label="Toggle fullscreen"
							class="flex h-7 items-center justify-center rounded-full border border-white/10 bg-black/60 px-2.5 text-[10px] font-medium text-white/80 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
							onclick={toggleFullscreen}
						>
							fullscreen
						</button>
					</div>
				{/if}
			{/if}

			{#if !isStarted || isPaused}
				<button
					type="button"
					aria-label={`${isPaused ? 'Resume' : 'Play'} ${title} trailer`}
					class="group absolute inset-0 z-10 h-full w-full bg-black"
					onclick={isPaused ? resumeTrailer : startTrailer}
				>
					<img
						src={thumbnail}
						alt={`${title} trailer thumbnail`}
						decoding="async"
						class="h-full w-full object-cover opacity-80 transition-opacity duration-300 group-hover:opacity-100"
					/>
					<span
						class="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-on-paper shadow-[0_8px_30px_rgb(0_0_0/0.5)] transition-transform duration-300 group-hover:scale-110"
					>
						<svg class="ml-0.5 h-5 w-5" viewBox="0 0 24 24" fill="currentColor"
							><path d="M8 5v14l11-7z" /></svg
						>
					</span>
				</button>
			{/if}
		</div>
	</div>
{/if}
