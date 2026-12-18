<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import Spinner from './Spinner.svelte';

	// A small "are you sure?" box for deletes and merges.
	let {
		open = $bindable(false),
		title,
		message,
		confirmLabel = 'Delete',
		busy = false,
		onconfirm
	}: {
		open: boolean;
		title: string;
		message: string;
		confirmLabel?: string;
		busy?: boolean;
		onconfirm: () => void;
	} = $props();
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 backdrop-blur-[2px]"
		role="presentation"
		transition:fade={{ duration: 150 }}
		onclick={(e) => e.target === e.currentTarget && (open = false)}
		onkeydown={(e) => e.key === 'Escape' && (open = false)}
	>
		<div
			class="a-card w-full max-w-sm"
			role="alertdialog"
			aria-modal="true"
			aria-labelledby="confirm-title"
			transition:scale={{ start: 0.96, duration: 150 }}
		>
			<p class="text-3xl" aria-hidden="true">🍿</p>
			<h2 id="confirm-title" class="a-h2 mt-2 !text-xl">{title}</h2>
			<p class="mt-2 text-sm a-muted">{message}</p>
			<div class="mt-6 flex justify-end gap-2">
				<button type="button" class="a-btn a-btn-ghost" onclick={() => (open = false)}
					>Cancel</button
				>
				<!-- svelte-ignore a11y_autofocus -->
				<button
					type="button"
					class="a-btn !bg-[var(--a-danger)]"
					disabled={busy}
					autofocus
					onclick={onconfirm}
					>{#if busy}<Spinner /> Working…{:else}{confirmLabel}{/if}</button
				>
			</div>
		</div>
	</div>
{/if}
