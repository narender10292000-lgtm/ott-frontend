<script lang="ts">
	import { toast } from 'svelte-sonner';
	import ConfirmDialog from '$lib/admin/ConfirmDialog.svelte';
	import { adminApi, errorMessage, type AdminTag } from '$lib/admin/api';

	let tags = $state<AdminTag[]>([]);
	let query = $state('');
	let newName = $state('');
	let editing = $state<string | null>(null);
	let editName = $state('');
	let mergeFrom = $state<AdminTag | null>(null);
	let mergeInto = $state('');
	let deleteTag = $state<AdminTag | null>(null);
	let confirmMerge = $state(false);
	let confirmDelete = $state(false);
	let busy = $state(false);

	const load = async () => {
		try {
			tags = (await adminApi.tags.list(query.trim())).data;
		} catch (error) {
			toast.error(errorMessage(error));
		}
	};

	$effect(() => {
		void query;
		const timer = setTimeout(load, 200);
		return () => clearTimeout(timer);
	});

	const run = async (action: () => Promise<unknown>, success: string) => {
		busy = true;
		try {
			await action();
			toast.success(success);
			await load();
			return true;
		} catch (error) {
			toast.error(errorMessage(error));
			return false;
		} finally {
			busy = false;
		}
	};

	const add = async (event: SubmitEvent) => {
		event.preventDefault();
		const name = newName.trim();
		if (name && (await run(() => adminApi.tags.create(name), `“${name}” added`))) newName = '';
	};

	const rename = async (tag: AdminTag) => {
		const name = editName.trim();
		if (!name || name === tag.name) return (editing = null);
		if (await run(() => adminApi.tags.rename(tag.id, name), 'Renamed')) editing = null;
	};
</script>

<div class="flex flex-wrap items-end justify-between gap-4">
	<div>
		<p class="text-sm font-medium a-muted">Catalog</p>
		<h1 class="a-h1">Tags</h1>
	</div>
	<form class="flex w-full gap-2 sm:w-auto" onsubmit={add}>
		<input
			class="a-input w-56"
			placeholder="New tag name"
			aria-label="New tag name"
			bind:value={newName}
		/>
		<button class="a-btn" type="submit" disabled={busy || !newName.trim()}>＋ Add tag</button>
	</form>
</div>

<div class="a-card mt-6 !p-0">
	<div class="border-b border-[var(--a-line)] p-4">
		<input
			class="a-input max-w-xs"
			type="search"
			placeholder="Search tags…"
			aria-label="Search tags"
			bind:value={query}
		/>
	</div>
	<table class="a-table a-table-stack">
		<thead
			><tr
				><th>Tag</th><th>Movies</th><th>Platforms</th><th><span class="sr-only">Actions</span></th
				></tr
			></thead
		>
		<tbody>
			{#each tags as tag (tag.id)}
				<tr>
					<td>
						{#if editing === tag.id}
							<form class="flex gap-2" onsubmit={(e) => (e.preventDefault(), rename(tag))}>
								<!-- svelte-ignore a11y_autofocus -->
								<input
									class="a-input max-w-[14rem]"
									aria-label="New name"
									bind:value={editName}
									autofocus
								/>
								<button class="a-btn a-btn-sm" type="submit" disabled={busy}>Save</button>
								<button
									class="a-btn a-btn-ghost a-btn-sm"
									type="button"
									onclick={() => (editing = null)}>Cancel</button
								>
							</form>
						{:else}
							<span class="a-chip">{tag.name}</span>
						{/if}
					</td>
					<td class="font-display font-extrabold" data-label="movies">{tag.movie_count}</td>
					<td class="font-display font-extrabold" data-label="platforms">{tag.platform_count}</td>
					<td>
						<div class="flex justify-start gap-2 md:justify-end">
							<button
								type="button"
								class="a-btn a-btn-ghost a-btn-sm"
								onclick={() => ((editing = tag.id), (editName = tag.name))}>Rename</button
							>
							<button
								type="button"
								class="a-btn a-btn-ghost a-btn-sm"
								onclick={() => ((mergeFrom = tag), (mergeInto = ''))}>Merge</button
							>
							<button
								type="button"
								class="a-btn a-btn-danger a-btn-sm"
								onclick={() => ((deleteTag = tag), (confirmDelete = true))}>Delete</button
							>
						</div>
					</td>
				</tr>
			{:else}
				<tr><td colspan="4" class="p-10 text-center a-muted">No tags found</td></tr>
			{/each}
		</tbody>
	</table>
</div>

{#if mergeFrom}
	<div
		class="fixed inset-0 z-40 flex items-center justify-center bg-black/30 px-4"
		role="presentation"
		onclick={(e) => e.target === e.currentTarget && (mergeFrom = null)}
	>
		<div
			class="a-card w-full max-w-sm"
			role="dialog"
			aria-modal="true"
			aria-labelledby="merge-title"
		>
			<h2 id="merge-title" class="a-h2 !text-lg">Merge “{mergeFrom.name}” into…</h2>
			<p class="mt-2 text-sm a-muted">
				Its movies and platforms move to the tag you pick, then “{mergeFrom.name}” is deleted.
			</p>
			<select class="a-input mt-4" aria-label="Tag to merge into" bind:value={mergeInto}>
				<option value="">Pick a tag</option>
				{#each tags.filter((t) => t.id !== mergeFrom?.id) as tag (tag.id)}
					<option value={tag.id}>{tag.name}</option>
				{/each}
			</select>
			<div class="mt-6 flex justify-end gap-2">
				<button type="button" class="a-btn a-btn-ghost" onclick={() => (mergeFrom = null)}
					>Cancel</button
				>
				<button
					type="button"
					class="a-btn"
					disabled={!mergeInto}
					onclick={() => (confirmMerge = true)}>Merge</button
				>
			</div>
		</div>
	</div>
{/if}

<ConfirmDialog
	bind:open={confirmMerge}
	title="Merge “{mergeFrom?.name}”?"
	message="This can't be undone."
	confirmLabel="Merge"
	{busy}
	onconfirm={async () => {
		const from = mergeFrom;
		if (from && (await run(() => adminApi.tags.merge(from.id, mergeInto), 'Merged')))
			mergeFrom = null;
		confirmMerge = false;
	}}
/>

<ConfirmDialog
	bind:open={confirmDelete}
	title="Delete “{deleteTag?.name}”?"
	message="It's removed from {deleteTag?.movie_count ?? 0} movies and {deleteTag?.platform_count ??
		0} platforms. This can't be undone."
	{busy}
	onconfirm={async () => {
		const tag = deleteTag;
		if (tag) await run(() => adminApi.tags.remove(tag.id), `“${tag.name}” deleted`);
		confirmDelete = false;
	}}
/>
