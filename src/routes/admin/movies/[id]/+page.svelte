<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { untrack } from 'svelte';
	import { slide } from 'svelte/transition';
	import { toast } from 'svelte-sonner';
	import { getYouTubeId, type movie } from '$lib';
	import MovieDetailPopup from '$lib/components/MovieDetailPopup.svelte';
	import ChipInput from '$lib/admin/ChipInput.svelte';
	import ConfirmDialog from '$lib/admin/ConfirmDialog.svelte';
	import Icon from '$lib/admin/Icon.svelte';
	import Spinner from '$lib/admin/Spinner.svelte';
	import {
		adminApi,
		AdminApiError,
		errorMessage,
		type AdminPlatform,
		type FieldErrors,
		type MovieInput
	} from '$lib/admin/api';
	import { createImageStatus } from '$lib/admin/imageStatus.svelte';

	const MAX_PICTURES = 8;
	const LANGUAGES = [
		'Telugu',
		'Hindi',
		'Tamil',
		'Kannada',
		'Malayalam',
		'English',
		'Marathi',
		'Bengali'
	];

	const id = $derived($page.params.id === 'new' ? null : ($page.params.id ?? null));

	const empty = (): MovieInput => ({
		title: '',
		description: '',
		release_date: '',
		ott_release_date: '',
		director: '',
		music_director: '',
		rating: null,
		content_rating: 'UA',
		languages: [],
		cast: { actor: '', actress: '' },
		poster_url: '',
		picture_urls: [],
		trailer_url: '',
		platform_ids: [],
		tag_names: []
	});

	let form = $state<MovieInput>(empty());
	let errors = $state<FieldErrors>({});
	let platforms = $state<AdminPlatform[]>([]);
	let tagNames = $state<string[]>([]);
	let loading = $state(true);
	let saving = $state(false);
	let confirmDelete = $state(false);
	let deleting = $state(false);
	let previewMode = $state<'card' | 'popup'>('card');
	let fullPreview = $state(false);
	const images = createImageStatus();

	// Load the movie (or start empty), plus platforms and tags for the pickers.
	$effect(() => {
		const movieId = id;
		loading = true;
		errors = {};
		Promise.all([
			movieId ? adminApi.movies.get(movieId) : Promise.resolve(null),
			adminApi.platforms.list(),
			adminApi.tags.list()
		])
			.then(([item, platformPage, tagPage]) => {
				platforms = platformPage.data;
				tagNames = tagPage.data.map((t) => t.name);
				form = item ? fromMovie(item) : empty();
			})
			.catch((error) => toast.error(errorMessage(error)))
			.finally(() => (loading = false));
	});

	const fromMovie = (item: movie): MovieInput => ({
		title: item.title,
		description: item.description,
		release_date: item.release_date ?? '',
		ott_release_date: item.ott_release_date ?? '',
		director: item.director ?? '',
		music_director: item.music_director ?? '',
		rating: item.rating === null ? null : Number(item.rating),
		content_rating: item.content_rating ?? 'UA',
		languages: item.languages ?? [],
		cast: { actor: item.cast?.actor ?? '', actress: item.cast?.actress ?? '' },
		poster_url: item.images?.poster ?? '',
		picture_urls: item.images?.pictures ?? [],
		trailer_url: item.trailer_url ?? '',
		platform_ids: item.platforms?.map((p) => p.id) ?? [],
		tag_names: item.tags ?? []
	});

	$effect(() => {
		images.check(form.poster_url.trim());
		form.picture_urls.forEach((url) => images.check(url.trim()));
	});

	// The same required fields the API checks, so most mistakes show before saving.
	const validate = (): FieldErrors => {
		const found: FieldErrors = {};
		const need = (key: string, ok: boolean, message = "can't be blank") => {
			if (!ok) found[key] = [message];
		};
		need('title', !!form.title.trim());
		need('description', !!form.description.trim());
		need('release_date', !!form.release_date);
		need('ott_release_date', !!form.ott_release_date);
		need('director', !!form.director.trim());
		need('music_director', !!form.music_director.trim());
		need('cast_actor', !!form.cast.actor.trim());
		need('cast_actress', !!form.cast.actress.trim());
		need('languages', form.languages.length > 0, 'add at least one language');
		need('platforms', form.platform_ids.length > 0, 'pick at least one platform');
		need(
			'rating',
			form.rating !== null && form.rating >= 0 && form.rating <= 10,
			'must be between 0 and 10'
		);
		need(
			'poster_url',
			/^https?:\/\/\S+$/.test(form.poster_url.trim()),
			'add a poster link starting with https://'
		);
		if (form.trailer_url.trim()) {
			need('trailer_url', !!getYouTubeId(form.trailer_url), 'must be a YouTube link');
		}
		return found;
	};

	const error = (key: string) => errors[key]?.[0];

	// "1 picture", "2 pictures"
	const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

	// A red message goes away as soon as that field is fixed, not only on the next Save.
	$effect(() => {
		void JSON.stringify(form); // runs again whenever any field changes
		untrack(() => {
			const shown = Object.keys(errors);
			if (!shown.length) return;
			const stillWrong = validate();
			const kept = Object.fromEntries(
				shown.filter((key) => stillWrong[key]).map((key) => [key, errors[key]])
			);
			if (Object.keys(kept).length !== shown.length) errors = kept;
		});
	});

	const save = async () => {
		errors = validate();
		if (Object.keys(errors).length) {
			toast.error('Please fill the highlighted fields');
			return;
		}
		saving = true;
		try {
			const saved = await adminApi.movies.save(id, {
				...form,
				picture_urls: form.picture_urls.map((u) => u.trim()).filter(Boolean),
				poster_url: form.poster_url.trim(),
				trailer_url: form.trailer_url.trim()
			});
			toast.success(id ? 'Saved' : `${saved.title} added`);
			if (!id) await goto(`/admin/movies/${saved.id}`, { replaceState: true });
			else form = fromMovie(saved);
		} catch (err) {
			if (err instanceof AdminApiError && err.status === 422) errors = err.errors;
			toast.error(errorMessage(err));
		} finally {
			saving = false;
		}
	};

	const remove = async () => {
		if (!id) return;
		deleting = true;
		try {
			await adminApi.movies.remove(id);
			toast.success(`${form.title} deleted`);
			await goto('/admin/movies');
		} catch (err) {
			toast.error(errorMessage(err));
		} finally {
			deleting = false;
			confirmDelete = false;
		}
	};

	const togglePlatform = (platformId: string) => {
		form.platform_ids = form.platform_ids.includes(platformId)
			? form.platform_ids.filter((p) => p !== platformId)
			: [...form.platform_ids, platformId];
	};

	const movePicture = (index: number, by: number) => {
		const next = [...form.picture_urls];
		const [item] = next.splice(index, 1);
		next.splice(index + by, 0, item);
		form.picture_urls = next;
	};

	// What the site would show, built from the form as you type.
	const firstPlatform = $derived(platforms.find((p) => form.platform_ids.includes(p.id)));
	const previewMovie = $derived<movie>({
		id: id ?? 'preview',
		title: form.title || 'Movie title',
		description: form.description,
		release_date: form.release_date,
		ott_release_date: form.ott_release_date,
		cast: { actor: form.cast.actor, actress: form.cast.actress },
		director: form.director,
		music_director: form.music_director,
		images: {
			poster: form.poster_url.trim() || undefined,
			pictures: form.picture_urls.map((u) => u.trim()).filter(Boolean)
		},
		trailer_url: form.trailer_url.trim() || null,
		languages: form.languages,
		rating: form.rating === null ? null : String(form.rating),
		content_rating: form.content_rating,
		tags: form.tag_names,
		platforms: platforms
			.filter((p) => form.platform_ids.includes(p.id))
			.map((p) => ({ id: p.id, name: p.name }))
	});

	// The inline preview is the real site in a phone-sized frame; it gets the movie by message.
	let frame = $state<HTMLIFrameElement>();
	let previewWidth = $state(320);
	const previewScale = $derived(Math.min(1, previewWidth / 375));
	const previewHeight = $derived(previewMode === 'card' ? 250 : 760);
	const sendPreview = () => {
		frame?.contentWindow?.postMessage(
			{
				type: 'filmyflicks-preview',
				mode: previewMode,
				movie: $state.snapshot(previewMovie),
				ott: firstPlatform?.name ?? null,
				logoUrl: firstPlatform?.logo_url ?? null
			},
			location.origin
		);
	};
	$effect(() => {
		void previewMovie;
		void previewMode;
		void firstPlatform;
		sendPreview();
	});

	// The frame says when it's ready to receive the movie.
	const onmessage = (event: MessageEvent) => {
		if (event.origin === location.origin && event.data?.type === 'filmyflicks-preview-ready') {
			sendPreview();
		}
	};

	const checks = $derived([
		{
			ok: Object.keys(validate()).length === 0,
			label:
				Object.keys(validate()).length === 0
					? 'All required fields filled'
					: `${plural(Object.keys(validate()).length, 'required field')} to fill`
		},
		{
			ok: images.of(form.poster_url.trim()) === 'ok',
			label:
				images.of(form.poster_url.trim()) === 'broken'
					? 'Poster link is broken'
					: images.of(form.poster_url.trim()) === 'ok'
						? 'Poster loads'
						: 'Add a poster link'
		},
		{
			ok: form.picture_urls.every((u) => !u.trim() || images.of(u.trim()) !== 'broken'),
			label: form.picture_urls.some((u) => u.trim() && images.of(u.trim()) === 'broken')
				? 'A picture link is broken'
				: plural(form.picture_urls.filter((u) => u.trim()).length, 'extra picture')
		},
		{
			ok: !form.trailer_url.trim() || !!getYouTubeId(form.trailer_url),
			label: !form.trailer_url.trim()
				? 'No trailer (optional)'
				: getYouTubeId(form.trailer_url)
					? 'Trailer link works'
					: 'Trailer must be a YouTube link'
		}
	]);
</script>

<svelte:window {onmessage} />
<svelte:head><title>{id ? form.title || 'Movie' : 'New movie'} · Admin</title></svelte:head>

{#snippet field(key: string, label: string)}
	{#if error(key)}<p class="a-error">{label} {error(key)}</p>{/if}
{/snippet}

<header class="a-hero">
	<div class="a-hero-icon"><Icon name="film" size={26} /></div>
	<div class="min-w-0 flex-1">
		<a
			href="/admin/movies"
			class="inline-flex items-center gap-1 text-sm font-semibold a-muted hover:text-[var(--a-purple)]"
			><Icon name="arrow-left" size={15} /> Movies</a
		>
		<h1 class="a-h1 mt-1 truncate">{id ? form.title || 'Movie' : 'New movie'}</h1>
	</div>
	<div class="hidden items-center gap-2 md:flex">
		{#if id}<button
				type="button"
				class="a-iconbtn danger"
				data-tip="Delete"
				aria-label="Delete"
				onclick={() => (confirmDelete = true)}><Icon name="trash" /></button
			>{/if}
		<a href="/admin/movies" class="a-btn a-btn-ghost">Cancel</a>
		<button type="button" class="a-btn" disabled={saving || loading} onclick={save}>
			{#if saving}<Spinner /> Saving…{:else}<Icon name="check" />
				{id ? 'Save changes' : 'Add movie'}{/if}
		</button>
	</div>
</header>

{#if loading}
	<div class="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]" aria-busy="true">
		<div class="flex flex-col gap-5">
			<div class="a-skel h-56 rounded-2xl"></div>
			<div class="a-skel h-44 rounded-2xl"></div>
		</div>
		<div class="a-skel h-72 rounded-2xl"></div>
	</div>
{:else}
	<div
		class="a-stagger mt-6 grid gap-5 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_24rem]"
	>
		<div class="a-stagger flex min-w-0 flex-col gap-5">
			<!-- 1 · Basics -->
			<section class="a-card">
				<div class="mb-4 flex items-center gap-2.5">
					<span class="a-sticker">1</span>
					<h2 class="a-h2">Basics</h2>
				</div>
				<div class="grid grid-cols-2 gap-4 sm:grid-cols-[1fr_8rem_8rem]">
					<div class="col-span-2 sm:col-span-1">
						<label class="a-label" for="title">Title *</label>
						<input
							id="title"
							class="a-input"
							bind:value={form.title}
							aria-invalid={error('title') ? 'true' : undefined}
						/>
						{@render field('title', 'Title')}
					</div>
					<div>
						<label class="a-label" for="rating">Rating (0–10) *</label>
						<input
							id="rating"
							class="a-input"
							type="number"
							min="0"
							max="10"
							step="0.1"
							bind:value={form.rating}
							aria-invalid={error('rating') ? 'true' : undefined}
						/>
						{@render field('rating', 'Rating')}
					</div>
					<div>
						<label class="a-label" for="certificate">Certificate *</label>
						<select id="certificate" class="a-input" bind:value={form.content_rating}>
							<option value="U">U</option>
							<option value="UA">U/A</option>
							<option value="A">A</option>
						</select>
					</div>
				</div>
				<div class="mt-4">
					<label class="a-label" for="description">Description *</label>
					<textarea
						id="description"
						class="a-input"
						rows="2"
						maxlength="300"
						bind:value={form.description}
						aria-invalid={error('description') ? 'true' : undefined}
					></textarea>
					<p class="a-hint">{form.description.length} / 300 characters</p>
					{@render field('description', 'Description')}
				</div>
				<div class="mt-4">
					<label class="a-label" for="languages">Languages *</label>
					<ChipInput
						id="languages"
						bind:values={form.languages}
						suggestions={LANGUAGES}
						placeholder="e.g. Telugu"
						invalid={!!error('languages')}
					/>
					{@render field('languages', 'Languages:')}
				</div>
			</section>

			<div class="a-stagger grid gap-5 xl:grid-cols-2">
				<!-- 2 · Dates & where to watch -->
				<section class="a-card">
					<div class="mb-4 flex items-center gap-2.5">
						<span class="a-sticker s-red tilt-right">2</span>
						<h2 class="a-h2">Dates & where to watch</h2>
					</div>
					<div class="grid grid-cols-2 gap-4">
						<div>
							<label class="a-label" for="release">In theatres *</label>
							<input
								id="release"
								class="a-input"
								type="date"
								bind:value={form.release_date}
								aria-invalid={error('release_date') ? 'true' : undefined}
							/>
							{@render field('release_date', 'Date')}
						</div>
						<div>
							<label class="a-label" for="ott-release">On streaming *</label>
							<input
								id="ott-release"
								class="a-input"
								type="date"
								bind:value={form.ott_release_date}
								aria-invalid={error('ott_release_date') ? 'true' : undefined}
							/>
							{@render field('ott_release_date', 'Date')}
						</div>
					</div>
					<p class="a-label mt-4">Platforms *</p>
					<div class="flex flex-wrap gap-2" role="group" aria-label="Platforms">
						{#each platforms as platform (platform.id)}
							{@const on = form.platform_ids.includes(platform.id)}
							<button
								type="button"
								class="a-chip {on ? 'a-chip-on' : 'a-chip-off'}"
								aria-pressed={on}
								onclick={() => togglePlatform(platform.id)}
								>{on ? '✓ ' : '＋ '}{platform.name}</button
							>
						{/each}
					</div>
					{@render field('platforms', 'Platforms:')}
				</section>

				<!-- 3 · People -->
				<section class="a-card">
					<div class="mb-4 flex items-center gap-2.5">
						<span class="a-sticker s-purple">3</span>
						<h2 class="a-h2">People</h2>
					</div>
					<div class="grid grid-cols-2 gap-4">
						<div>
							<label class="a-label" for="director">Director *</label>
							<input
								id="director"
								class="a-input"
								bind:value={form.director}
								aria-invalid={error('director') ? 'true' : undefined}
							/>
							{@render field('director', 'Director')}
						</div>
						<div>
							<label class="a-label" for="music">Music *</label>
							<input
								id="music"
								class="a-input"
								bind:value={form.music_director}
								aria-invalid={error('music_director') ? 'true' : undefined}
							/>
							{@render field('music_director', 'Music director')}
						</div>
						<div>
							<label class="a-label" for="actor">Lead actor *</label>
							<input
								id="actor"
								class="a-input"
								bind:value={form.cast.actor}
								aria-invalid={error('cast_actor') ? 'true' : undefined}
							/>
							{@render field('cast_actor', 'Lead actor')}
						</div>
						<div>
							<label class="a-label" for="actress">Lead actress *</label>
							<input
								id="actress"
								class="a-input"
								bind:value={form.cast.actress}
								aria-invalid={error('cast_actress') ? 'true' : undefined}
							/>
							{@render field('cast_actress', 'Lead actress')}
						</div>
					</div>
				</section>
			</div>

			<!-- 4 · Pictures & trailer -->
			<section class="a-card">
				<div class="mb-4 flex items-center gap-2.5">
					<span class="a-sticker s-blue tilt-right">4</span>
					<h2 class="a-h2">Pictures & trailer</h2>
				</div>
				<div class="grid gap-5 sm:grid-cols-[7rem_1fr]">
					<div>
						<p class="a-label">Poster *</p>
						<div
							class="a-thumb aspect-[2/3] w-28 {images.of(form.poster_url.trim()) === 'broken'
								? 'ring-2 ring-[var(--a-danger)]'
								: ''}"
						>
							{#if images.of(form.poster_url.trim()) === 'ok'}
								<img src={form.poster_url.trim()} alt="Poster preview" />
							{:else}
								<span
									class="absolute inset-0 flex items-center justify-center p-2 text-center text-xs a-muted"
								>
									{images.of(form.poster_url.trim()) === 'broken' ? 'Link broken' : 'No poster yet'}
								</span>
							{/if}
						</div>
					</div>
					<div class="min-w-0">
						<label class="a-label" for="poster">Poster link *</label>
						<input
							id="poster"
							class="a-input"
							placeholder="https://…"
							bind:value={form.poster_url}
							aria-invalid={error('poster_url') ? 'true' : undefined}
						/>
						{@render field('poster_url', 'Poster')}

						<p class="a-label mt-5">
							More pictures · optional, up to {MAX_PICTURES}, shown in this order
						</p>
						<div class="flex flex-col gap-2">
							{#each form.picture_urls as _, index (index)}
								{@const url = form.picture_urls[index].trim()}
								<div
									class="flex flex-wrap items-center gap-2 sm:flex-nowrap"
									transition:slide={{ duration: 200 }}
								>
									<div
										class="a-thumb h-10 w-16 shrink-0 {images.of(url) === 'broken'
											? 'ring-2 ring-[var(--a-danger)]'
											: ''}"
									>
										{#if images.of(url) === 'ok'}<img src={url} alt="" />{/if}
									</div>
									<input
										class="a-input min-w-0 flex-1 basis-[calc(100%-4.5rem)] sm:basis-auto"
										placeholder="https://…"
										aria-label="Picture {index + 1} link"
										bind:value={form.picture_urls[index]}
									/>
									<button
										type="button"
										class="a-iconbtn ml-auto sm:ml-0"
										data-tip="Move up"
										aria-label="Move earlier"
										disabled={index === 0}
										onclick={() => movePicture(index, -1)}><Icon name="up" /></button
									>
									<button
										type="button"
										class="a-iconbtn"
										data-tip="Move down"
										aria-label="Move later"
										disabled={index === form.picture_urls.length - 1}
										onclick={() => movePicture(index, 1)}><Icon name="down" /></button
									>
									<button
										type="button"
										class="a-iconbtn danger"
										data-tip="Remove"
										aria-label="Remove picture {index + 1}"
										onclick={() =>
											(form.picture_urls = form.picture_urls.filter((__, i) => i !== index))}
										><Icon name="trash" /></button
									>
								</div>
							{/each}
						</div>
						<button
							type="button"
							class="mt-2 w-full rounded-xl border-2 border-dashed border-[var(--a-purple)] bg-[#f6e7f6] text-[var(--a-purple)] px-4 py-3 text-sm font-bold disabled:opacity-40"
							disabled={form.picture_urls.length >= MAX_PICTURES}
							onclick={() => (form.picture_urls = [...form.picture_urls, ''])}
							><span class="inline-flex items-center gap-2"><Icon name="image" /> Add picture</span
							></button
						>
						{@render field('picture_urls', 'Pictures')}

						<label class="a-label mt-5" for="trailer">Trailer (YouTube) · optional</label>
						<input
							id="trailer"
							class="a-input"
							placeholder="https://www.youtube.com/watch?v=…"
							bind:value={form.trailer_url}
							aria-invalid={error('trailer_url') ? 'true' : undefined}
						/>
						{@render field('trailer_url', 'Trailer')}
					</div>
				</div>
			</section>
		</div>

		<!-- Live preview and tags -->
		<div class="a-stagger flex flex-col gap-5 lg:sticky lg:top-6 lg:self-start">
			<section class="a-card">
				<div class="flex items-center justify-between">
					<h2 class="a-h2">Live preview</h2>
					<span class="text-xs a-muted">updates as you type</span>
				</div>
				<div
					class="mt-3 flex gap-1 rounded-full border border-[var(--a-line)] bg-[var(--a-bg)] p-1"
					role="tablist"
				>
					<button
						type="button"
						role="tab"
						aria-selected={previewMode === 'card'}
						class="flex-1 rounded-full py-1.5 text-sm font-semibold {previewMode === 'card'
							? 'bg-white shadow'
							: 'a-muted'}"
						onclick={() => (previewMode = 'card')}>🎟 Movie card</button
					>
					<button
						type="button"
						role="tab"
						aria-selected={previewMode === 'popup'}
						class="flex-1 rounded-full py-1.5 text-sm font-semibold {previewMode === 'popup'
							? 'bg-white shadow'
							: 'a-muted'}"
						onclick={() => (previewMode = 'popup')}>🎬 Movie info</button
					>
				</div>
				<!-- a real phone-width page (375px), scaled down to fit the panel -->
				<div
					class="relative mt-3 overflow-hidden rounded-xl bg-[#0a0a0b] transition-[height] duration-300"
					bind:clientWidth={previewWidth}
					style="height: {previewHeight * previewScale}px"
				>
					<iframe
						bind:this={frame}
						title="Preview of how the movie looks on the site"
						src="/admin/preview"
						class="absolute left-0 top-0 origin-top-left border-0"
						style="width: 375px; height: {previewHeight}px; transform: scale({previewScale})"
					></iframe>
				</div>
				<button
					type="button"
					class="a-btn a-btn-ghost mt-3 w-full"
					onclick={() => (fullPreview = true)}
					><Icon name="external" size={16} /> Open full-size preview</button
				>
				<ul class="mt-4 flex flex-col gap-1.5 text-sm font-medium">
					{#each checks as check (check.label)}
						<li class="flex items-center gap-2">
							<span class={check.ok ? 'text-[var(--a-ok)]' : 'text-[var(--a-danger)]'}
								>{check.ok ? '✓' : '!'}</span
							>
							{check.label}
						</li>
					{/each}
				</ul>
			</section>

			<section class="a-card">
				<h2 class="a-h2 mb-3">Tags</h2>
				<ChipInput
					bind:values={form.tag_names}
					suggestions={tagNames}
					placeholder="Type to find or add a tag…"
				/>
			</section>
		</div>
	</div>
{/if}

{#if fullPreview}
	<MovieDetailPopup
		movie={previewMovie}
		ott={firstPlatform?.name ?? null}
		logoUrl={firstPlatform?.logo_url}
		preview
		onclose={() => (fullPreview = false)}
	/>
{/if}

<!-- phones: the actions stay at the bottom of the screen -->
<div
	class="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-[var(--a-line)] bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden"
>
	{#if id}<button
			type="button"
			class="a-btn a-btn-danger"
			aria-label="Delete"
			onclick={() => (confirmDelete = true)}>Delete</button
		>{/if}
	<a href="/admin/movies" class="a-btn a-btn-ghost">Cancel</a>
	<button type="button" class="a-btn flex-1" disabled={saving || loading} onclick={save}
		>{#if saving}<Spinner /> Saving…{:else}<Icon name="check" />
			{id ? 'Save' : 'Add movie'}{/if}</button
	>
</div>

<ConfirmDialog
	bind:open={confirmDelete}
	title="Delete {form.title}?"
	message="It disappears from the site straight away. This can't be undone."
	busy={deleting}
	onconfirm={remove}
/>
