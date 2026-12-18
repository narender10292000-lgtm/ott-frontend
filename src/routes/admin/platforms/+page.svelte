<script lang="ts">
	import { goto } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	import PlatformLogo from '$lib/components/PlatformLogo.svelte';
	import Icon from '$lib/admin/Icon.svelte';
	import SkeletonRows from '$lib/admin/SkeletonRows.svelte';
	import { adminApi, errorMessage, type AdminPlatform } from '$lib/admin/api';

	let platforms = $state<AdminPlatform[]>([]);
	let query = $state('');
	let loading = $state(true);

	$effect(() => {
		const q = query.trim();
		const timer = setTimeout(() => {
			adminApi.platforms
				.list(q)
				.then((result) => (platforms = result.data))
				.catch((error) => toast.error(errorMessage(error)))
				.finally(() => (loading = false));
		}, 200);
		return () => clearTimeout(timer);
	});
</script>

<header class="a-hero">
	<div class="a-hero-icon"><Icon name="tv" size={26} /></div>
	<div class="min-w-0 flex-1">
		<h1 class="a-h1">Platforms</h1>
		<p class="a-hero-count"><b>{loading ? '…' : platforms.length}</b> streaming platforms</p>
	</div>
	<a href="/admin/platforms/new" class="a-btn"><Icon name="plus" /> New platform</a>
</header>

<div class="a-card mt-6 !p-0">
	<div class="border-b border-[var(--a-line)] p-4">
		<input
			class="a-input max-w-xs"
			type="search"
			placeholder="Search platforms…"
			aria-label="Search platforms"
			bind:value={query}
		/>
	</div>
	{#if loading}
		<SkeletonRows rows={5} />
	{:else if !platforms.length}
		<div class="p-12 text-center">
			<p class="text-3xl">📺</p>
			<p class="mt-3 font-display text-lg font-bold">No platforms found</p>
		</div>
	{:else}
		<ul class="a-list divide-y divide-[var(--a-line)] md:hidden">
			{#each platforms as platform (platform.id)}
				<li>
					<a
						href="/admin/platforms/{platform.id}"
						class="a-row flex items-center gap-3 px-4 py-3 active:bg-[var(--a-field)]"
					>
						<PlatformLogo
							name={platform.name}
							logoUrl={platform.logo_url}
							class="h-11 w-11 shrink-0"
						/>
						<div class="min-w-0 flex-1">
							<p class="font-semibold">{platform.name}</p>
							<p class="truncate text-xs a-muted">
								{platform.tags.map((t) => t.name).join(', ') || 'No tags'}
							</p>
						</div>
						<p class="shrink-0 text-right text-xs a-muted">
							<span class="block font-display text-base font-extrabold text-[var(--a-ink)]"
								>{platform.movie_count ?? 0}</span
							>movies
						</p>
					</a>
				</li>
			{/each}
		</ul>
		<table class="a-table hidden md:table">
			<thead>
				<tr
					><th>Platform</th><th>Tags</th><th>Movies</th><th><span class="sr-only">Edit</span></th
					></tr
				>
			</thead>
			<tbody>
				{#each platforms as platform (platform.id)}
					<tr class="cursor-pointer" onclick={() => goto(`/admin/platforms/${platform.id}`)}>
						<td>
							<div class="flex items-center gap-3">
								<PlatformLogo name={platform.name} logoUrl={platform.logo_url} class="h-10 w-10" />
								<span class="font-semibold">{platform.name}</span>
							</div>
						</td>
						<td>
							<div class="flex flex-wrap gap-1.5">
								{#each platform.tags as tag (tag.id)}<span
										class="a-chip a-chip-off !py-0.5 !text-xs">{tag.name}</span
									>{/each}
							</div>
						</td>
						<td class="font-display font-extrabold">{platform.movie_count ?? 0}</td>
						<td class="text-right">
							<a
								href="/admin/platforms/{platform.id}"
								class="a-iconbtn a-reveal"
								data-tip="Edit"
								aria-label="Edit {platform.name}"
								onclick={(e) => e.stopPropagation()}><Icon name="pencil" /></a
							>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</div>
