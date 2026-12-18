<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { adminApi, AdminApiError } from '$lib/admin/api';

	let password = $state('');
	let error = $state('');
	let busy = $state(false);

	const next = $derived.by(() => {
		const target = $page.url.searchParams.get('next') ?? '';
		// Only ever return to an admin page.
		return target.startsWith('/admin') ? target : '/admin/movies';
	});

	const signIn = async (event: SubmitEvent) => {
		event.preventDefault();
		error = '';
		busy = true;
		try {
			await adminApi.signIn(password);
			await goto(next, { replaceState: true });
		} catch (err) {
			error =
				err instanceof AdminApiError
					? err.message
					: 'Could not reach the server. Is the API running?';
			password = '';
		} finally {
			busy = false;
		}
	};
</script>

<div class="flex min-h-screen items-center justify-center px-4">
	<form class="a-card w-full max-w-sm !p-8" onsubmit={signIn}>
		<div class="flex items-center gap-2">
			<span class="font-display text-2xl font-extrabold tracking-[-0.03em]">FilmyFlicks</span>
			<span class="a-chip !px-2 !py-0.5 !text-[11px]">admin</span>
		</div>
		<p class="mt-2 text-sm a-muted">Sign in to add and edit platforms, movies and tags.</p>

		<label class="a-label mt-7" for="password">Admin password</label>
		<!-- svelte-ignore a11y_autofocus -->
		<input
			id="password"
			class="a-input"
			type="password"
			autocomplete="current-password"
			autofocus
			bind:value={password}
			aria-invalid={error ? 'true' : undefined}
		/>
		{#if error}<p class="a-error" role="alert">{error}</p>{/if}

		<button class="a-btn mt-6 w-full" type="submit" disabled={busy || !password}>
			{busy ? 'Signing in…' : 'Sign in'}
		</button>
		<a href="/" class="mt-5 block text-center text-sm font-semibold a-muted hover:underline"
			>← Back to the site</a
		>
	</form>
</div>
