<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { untrack } from 'svelte';
	import { toast } from 'svelte-sonner';
	import OttCard from '$lib/components/OttCard.svelte';
	import ChipInput from '$lib/admin/ChipInput.svelte';
	import ConfirmDialog from '$lib/admin/ConfirmDialog.svelte';
	import Icon from '$lib/admin/Icon.svelte';
	import Spinner from '$lib/admin/Spinner.svelte';
	import {
		adminApi,
		AdminApiError,
		errorMessage,
		type FieldErrors,
		type PlatformInput
	} from '$lib/admin/api';
	import { createImageStatus } from '$lib/admin/imageStatus.svelte';

	const id = $derived($page.params.id === 'new' ? null : ($page.params.id ?? null));

	let form = $state<PlatformInput>({ name: '', logo_url: '', tag_names: [] });
	let movieCount = $state(0);
	let errors = $state<FieldErrors>({});
	let tagNames = $state<string[]>([]);
	let loading = $state(true);
	let saving = $state(false);
	let confirmDelete = $state(false);
	let deleting = $state(false);
	const images = createImageStatus();

	$effect(() => {
		const platformId = id;
		loading = true;
		Promise.all([
			platformId ? adminApi.platforms.get(platformId) : Promise.resolve(null),
			platformId ? adminApi.platforms.list() : Promise.resolve(null),
			adminApi.tags.list()
		])
			.then(([platform, all, tags]) => {
				tagNames = tags.data.map((t) => t.name);
				form = platform
					? {
							name: platform.name,
							logo_url: platform.logo_url,
							tag_names: platform.tags.map((t) => t.name)
						}
					: { name: '', logo_url: '', tag_names: [] };
				movieCount = all?.data.find((p) => p.id === platformId)?.movie_count ?? 0;
			})
			.catch((error) => toast.error(errorMessage(error)))
			.finally(() => (loading = false));
	});

	$effect(() => images.check(form.logo_url.trim()));

	const error = (key: string) => errors[key]?.[0];

	// A red message goes away as soon as that field is fixed, not only on the next Save.
	$effect(() => {
		const nameOk = !!form.name.trim();
		const logoOk = /^https?:\/\/\S+$/.test(form.logo_url.trim());
		untrack(() => {
			const { name, logo_url, ...rest } = errors;
			const next: FieldErrors = { ...rest };
			if (name && !nameOk) next.name = name;
			if (logo_url && !logoOk) next.logo_url = logo_url;
			if (Object.keys(next).length !== Object.keys(errors).length) errors = next;
		});
	});

	const save = async () => {
		errors = {};
		if (!form.name.trim()) errors.name = ["can't be blank"];
		if (!/^https?:\/\/\S+$/.test(form.logo_url.trim()))
			errors.logo_url = ['must be a link starting with https://'];
		if (Object.keys(errors).length) return toast.error('Please fill the highlighted fields');

		saving = true;
		try {
			const saved = await adminApi.platforms.save(id, { ...form, logo_url: form.logo_url.trim() });
			toast.success(id ? 'Saved' : `${saved.name} added`);
			if (!id) await goto(`/admin/platforms/${saved.id}`, { replaceState: true });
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
			await adminApi.platforms.remove(id);
			toast.success(`${form.name} deleted`);
			await goto('/admin/platforms');
		} catch (err) {
			toast.error(errorMessage(err));
		} finally {
			deleting = false;
			confirmDelete = false;
		}
	};

	const preview = $derived({
		id: id ?? 'preview',
		name: form.name || 'Platform name',
		logo_url: form.logo_url.trim(),
		tags: form.tag_names.map((name) => ({ id: name, name }))
	});
</script>

<svelte:head><title>{id ? form.name || 'Platform' : 'New platform'} · Admin</title></svelte:head>

<header class="a-hero">
	<div class="a-hero-icon"><Icon name="tv" size={26} /></div>
	<div class="min-w-0 flex-1">
		<a
			href="/admin/platforms"
			class="inline-flex items-center gap-1 text-sm font-semibold a-muted hover:text-[var(--a-purple)]"
			><Icon name="arrow-left" size={15} /> Platforms</a
		>
		<h1 class="a-h1 mt-1 truncate">{id ? form.name || 'Platform' : 'New platform'}</h1>
	</div>
	<div class="hidden items-center gap-2 md:flex">
		{#if id}<button
				type="button"
				class="a-iconbtn danger"
				data-tip="Delete"
				aria-label="Delete"
				onclick={() => (confirmDelete = true)}><Icon name="trash" /></button
			>{/if}
		<a href="/admin/platforms" class="a-btn a-btn-ghost">Cancel</a>
		<button type="button" class="a-btn" disabled={saving || loading} onclick={save}>
			{#if saving}<Spinner /> Saving…{:else}<Icon name="check" />
				{id ? 'Save changes' : 'Add platform'}{/if}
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
		<section class="a-card">
			<div class="mb-4 flex items-center gap-2.5">
				<span class="a-sticker">1</span>
				<h2 class="a-h2">Platform details</h2>
			</div>
			<label class="a-label" for="name">Name *</label>
			<input
				id="name"
				class="a-input"
				bind:value={form.name}
				aria-invalid={error('name') ? 'true' : undefined}
			/>
			{#if error('name')}<p class="a-error">Name {error('name')}</p>{/if}

			<label class="a-label mt-4" for="logo">Logo link *</label>
			<input
				id="logo"
				class="a-input"
				placeholder="https://…"
				bind:value={form.logo_url}
				aria-invalid={error('logo_url') ? 'true' : undefined}
			/>
			{#if error('logo_url')}<p class="a-error">Logo {error('logo_url')}</p>
			{:else if images.of(form.logo_url.trim()) === 'broken'}<p class="a-error">
					This logo link doesn't load
				</p>
			{:else if images.of(form.logo_url.trim()) === 'ok'}<p class="a-hint">✓ Logo loads</p>{/if}

			<label class="a-label mt-4" for="tags">Tags</label>
			<ChipInput
				id="tags"
				bind:values={form.tag_names}
				suggestions={tagNames}
				placeholder="e.g. Thriller"
			/>
		</section>

		<section class="a-card">
			<h2 class="a-h2">Live preview</h2>
			<p class="mt-1 text-xs a-muted">The platform's ticket on the home page</p>
			<!-- the preview shows the ticket only; clicking it doesn't open the site -->
			<div
				class="mt-3 rounded-xl bg-[#0a0a0b] p-4"
				role="presentation"
				onclickcapture={(event) => {
					event.preventDefault();
					event.stopPropagation();
				}}
			>
				<OttCard platform={preview} index={0} featured still />
			</div>
			{#if id}<p class="mt-3 text-sm a-muted">
					{movieCount}
					{movieCount === 1 ? 'movie' : 'movies'} on this platform
				</p>{/if}
		</section>
	</div>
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
	<a href="/admin/platforms" class="a-btn a-btn-ghost">Cancel</a>
	<button type="button" class="a-btn flex-1" disabled={saving || loading} onclick={save}
		>{#if saving}<Spinner /> Saving…{:else}<Icon name="check" />
			{id ? 'Save' : 'Add platform'}{/if}</button
	>
</div>

<ConfirmDialog
	bind:open={confirmDelete}
	title="Delete {form.name}?"
	message={movieCount
		? `Its ${movieCount} movie links are removed too (the movies themselves stay). This can't be undone.`
		: "This can't be undone."}
	busy={deleting}
	onconfirm={remove}
/>
