<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { adminApi, AdminApiError } from '$lib/admin/api';
	import Spinner from '$lib/admin/Spinner.svelte';

	let password = $state('');
	let showPassword = $state(false);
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

<div class="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
	<!-- soft blobs in the logo's colors -->
	<div class="blob left-[-8rem] top-[-6rem] bg-[var(--a-orange)]" aria-hidden="true"></div>
	<div
		class="blob bottom-[-8rem] right-[-6rem] bg-[var(--a-blue)] [animation-delay:-4s]"
		aria-hidden="true"
	></div>
	<div
		class="blob bottom-[10%] left-[18%] h-48 w-48 bg-[var(--a-red)] opacity-20 [animation-delay:-8s]"
		aria-hidden="true"
	></div>

	<form class="a-card relative w-full max-w-sm !p-8 text-center" onsubmit={signIn}>
		<img src="/brand/filmyflicks-icon.png" alt="" class="pop mx-auto h-24 w-24 object-contain" />
		<h1 class="a-wordmark mt-3 text-3xl">FilmyFlicks</h1>
		<span class="a-chip mt-2 !px-2.5 !py-0.5 !text-xs">admin</span>

		<div class="mt-8 text-left">
			<label class="a-label" for="password">Password</label>
			<div class="relative">
				<!-- svelte-ignore a11y_autofocus -->
				<input
					id="password"
					class="a-input !pr-12"
					type={showPassword ? 'text' : 'password'}
					autocomplete="current-password"
					autofocus
					bind:value={password}
					aria-invalid={error ? 'true' : undefined}
				/>
				<button
					type="button"
					class="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-lg text-[var(--a-muted)] transition-colors hover:text-[var(--a-purple)]"
					aria-label={showPassword ? 'Hide password' : 'Show password'}
					aria-pressed={showPassword}
					onclick={() => (showPassword = !showPassword)}
				>
					{#if showPassword}
						<!-- eye with a line through it -->
						<svg
							viewBox="0 0 24 24"
							class="h-5 w-5"
							fill="none"
							stroke="currentColor"
							stroke-width="1.8"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path
								d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.1 4.1M6.6 6.6A17.3 17.3 0 0 0 2 12s3.5 7 10 7a9.8 9.8 0 0 0 5.4-1.6"
							/>
							<path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
							<path d="M3 3l18 18" />
						</svg>
					{:else}
						<svg
							viewBox="0 0 24 24"
							class="h-5 w-5"
							fill="none"
							stroke="currentColor"
							stroke-width="1.8"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
							<circle cx="12" cy="12" r="3" />
						</svg>
					{/if}
				</button>
			</div>
			{#if error}<p class="a-error" role="alert">{error}</p>{/if}
		</div>

		<button class="a-btn mt-6 w-full !py-3" type="submit" disabled={busy || !password}>
			{#if busy}<Spinner /> Signing in…{:else}Sign in{/if}
		</button>
		<a href="/" class="mt-5 block text-sm font-semibold a-muted hover:text-[var(--a-purple)]"
			>← Back to the site</a
		>
	</form>
</div>

<style>
	.blob {
		position: absolute;
		width: 22rem;
		height: 22rem;
		border-radius: 999px;
		filter: blur(70px);
		opacity: 0.28;
		animation: drift 14s ease-in-out infinite alternate;
	}
	@keyframes drift {
		to {
			transform: translate(2.5rem, -1.5rem) scale(1.08);
		}
	}
	.pop {
		animation: pop 600ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.6) rotate(-8deg);
		}
	}
</style>
