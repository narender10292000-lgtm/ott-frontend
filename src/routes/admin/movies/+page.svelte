<script lang="ts">
	import { goto } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import { formatCertificate, getYear, getYouTubeId, type movie } from '$lib';
	import type { MoviesMeta } from '$lib/api';
	import { adminApi, errorMessage, type AdminPlatform } from '$lib/admin/api';
	import Pager from '$lib/admin/Pager.svelte';
	import Icon from '$lib/admin/Icon.svelte';
	import SkeletonRows from '$lib/admin/SkeletonRows.svelte';

	let movies = $state<movie[]>([]);
	let pagination = $state<MoviesMeta | null>(null);
	let platforms = $state<AdminPlatform[]>([]);
	let query = $state('');
	let platformId = $state('');
	let loading = $state(true);
	// Movies whose poster link doesn't load, flagged so they can be fixed.
	let brokenPosters = $state<Record<string, boolean>>({});
	let request = 0;

	const load = async (page = 1) => {
		const current = ++request;
		loading = true;
		try {
			const result = await adminApi.movies.list(query.trim(), platformId, page);
			if (current !== request) return;
			movies = result.data;
			pagination = result.pagination;
		} catch (error) {
			toast.error(errorMessage(error));
		} finally {
			if (current === request) loading = false;
		}
	};

	// Search waits until you stop typing for a moment.
	let timer: ReturnType<typeof setTimeout> | undefined;
	$effect(() => {
		void query;
		void platformId;
		clearTimeout(timer);
		timer = setTimeout(() => load(1), 250);
		return () => clearTimeout(timer);
	});

	$effect(() => {
		adminApi.platforms
			.list()
			.then((result) => (platforms = result.data))
			.catch(() => {});
	});
</script>

<header class="a-hero">
	<div class="a-hero-icon"><Icon name="film" size={26} /></div>
	<div class="min-w-0 flex-1">
		<h1 class="a-h1">Movies</h1>
		<p class="a-hero-count"><b>{pagination?.total_count ?? '…'}</b> movies in the catalog</p>
	</div>
	<a href="/admin/movies/new" class="a-btn"><Icon name="plus" /> New movie</a>
</header>

<div class="a-card mt-6 !p-0">
	<div class="flex flex-col gap-3 border-b border-[var(--a-line)] p-4 sm:flex-row">
		<input
			class="a-input sm:max-w-xs"
			type="search"
			placeholder="Search by title…"
			aria-label="Search movies"
			bind:value={query}
		/>
		<select
			class="a-input sm:max-w-[14rem]"
			aria-label="Filter by platform"
			bind:value={platformId}
		>
			<option value="">All platforms</option>
			{#each platforms as platform (platform.id)}
				<option value={platform.id}>{platform.name}</option>
			{/each}
		</select>
	</div>

	{#if loading && !movies.length}
		<SkeletonRows />
	{:else if !movies.length}
		<div class="p-12 text-center">
			<p class="text-3xl">🍿</p>
			<p class="mt-3 font-display text-lg font-bold">No movies found</p>
			<p class="mt-1 text-sm a-muted">
				{query || platformId
					? 'Try another search or platform.'
					: 'Add your first movie to get started.'}
			</p>
		</div>
	{:else}
		<!-- phones: one card per movie -->
		<ul class="a-list divide-y divide-[var(--a-line)] md:hidden" class:opacity-60={loading}>
			{#each movies as item (item.id)}
				<li>
					<a
						href="/admin/movies/{item.id}"
						class="a-row flex items-center gap-3 px-4 py-3 active:bg-[var(--a-field)]"
					>
						<div class="a-thumb h-16 w-11 shrink-0">
							{#if item.images?.poster && !brokenPosters[item.id]}
								<img
									src={item.images.poster}
									alt=""
									loading="lazy"
									onerror={() => (brokenPosters[item.id] = true)}
								/>
							{/if}
						</div>
						<div class="min-w-0 flex-1">
							<p class="truncate font-semibold">{item.title}</p>
							<p class="truncate text-xs a-muted">
								{getYear(item.release_date)} · {item.platforms?.map((p) => p.name).join(', ') ||
									'No platform'}
							</p>
							{#if brokenPosters[item.id]}
								<p class="text-xs font-semibold text-[var(--a-danger)]">⚠ Poster link broken</p>
							{/if}
						</div>
						<div class="shrink-0 text-right">
							<p class="font-display font-extrabold">{item.rating ?? '–'}</p>
							<p class="text-xs a-muted">
								{getYouTubeId(item.trailer_url)
									? '▶ trailer'
									: formatCertificate(item.content_rating)}
							</p>
						</div>
					</a>
				</li>
			{/each}
		</ul>

		<div class="hidden overflow-x-auto md:block">
			<table class="a-table" class:opacity-60={loading}>
				<thead>
					<tr>
						<th>Movie</th>
						<th>Platforms</th>
						<th>Rating</th>
						<th>Trailer</th>
						<th><span class="sr-only">Edit</span></th>
					</tr>
				</thead>
				<tbody>
					{#each movies as item (item.id)}
						<tr class="cursor-pointer" onclick={() => goto(`/admin/movies/${item.id}`)}>
							<td>
								<div class="flex items-center gap-3">
									<div class="a-thumb h-14 w-10 shrink-0">
										{#if item.images?.poster && !brokenPosters[item.id]}<img
												src={item.images.poster}
												alt=""
												loading="lazy"
												onerror={() => (brokenPosters[item.id] = true)}
											/>{/if}
									</div>
									<div class="min-w-0">
										<p class="font-semibold">{item.title}</p>
										<p class="text-xs a-muted">
											{getYear(item.release_date)} · {item.languages?.join(', ')}
										</p>
										{#if brokenPosters[item.id]}
											<p class="text-xs font-semibold text-[var(--a-danger)]">
												⚠ Poster link broken
											</p>
										{/if}
									</div>
								</div>
							</td>
							<td class="text-sm">{item.platforms?.map((p) => p.name).join(', ') || '–'}</td>
							<td>
								<span class="font-display font-extrabold">{item.rating ?? '–'}</span>
								<span class="ml-1 text-xs a-muted">{formatCertificate(item.content_rating)}</span>
							</td>
							<td class="text-sm"
								>{#if getYouTubeId(item.trailer_url)}<span class="a-chip !py-0.5 !text-xs"
										><Icon name="play" size={10} /> Trailer</span
									>{:else}<span class="a-muted">–</span>{/if}</td
							>
							<td class="text-right">
								<a
									href="/admin/movies/{item.id}"
									class="a-iconbtn a-reveal"
									data-tip="Edit"
									aria-label="Edit {item.title}"
									onclick={(e) => e.stopPropagation()}><Icon name="pencil" /></a
								>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>

<Pager {pagination} onpage={load} />
