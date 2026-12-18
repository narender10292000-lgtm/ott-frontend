<script lang="ts">
	// A list of chips you type into: Enter or comma adds one, ✕ removes it.
	// Suggestions (for example existing tags) show as you type, so you pick instead of retyping.
	let {
		values = $bindable([]),
		suggestions = [],
		placeholder = 'Type and press Enter',
		id,
		invalid = false
	}: {
		values: string[];
		suggestions?: string[];
		placeholder?: string;
		id?: string;
		invalid?: boolean;
	} = $props();

	let text = $state('');
	let focused = $state(false);

	const matches = $derived(
		text.trim()
			? suggestions
					.filter((s) => s.toLowerCase().includes(text.trim().toLowerCase()))
					.filter((s) => !values.some((v) => v.toLowerCase() === s.toLowerCase()))
					.slice(0, 6)
			: []
	);

	const add = (value: string) => {
		const clean = value.trim();
		if (clean && !values.some((v) => v.toLowerCase() === clean.toLowerCase())) {
			values = [...values, clean];
		}
		text = '';
	};

	const remove = (value: string) => (values = values.filter((v) => v !== value));

	const onkeydown = (event: KeyboardEvent) => {
		if (event.key === 'Enter' || event.key === ',') {
			event.preventDefault();
			add(matches[0] && event.key === 'Enter' && text.trim() ? matches[0] : text);
		} else if (event.key === 'Backspace' && !text && values.length) {
			values = values.slice(0, -1);
		}
	};
</script>

<div class="relative">
	<div
		class="a-input flex min-h-[42px] flex-wrap items-center gap-1.5 !py-1.5"
		aria-invalid={invalid ? 'true' : undefined}
	>
		{#each values as value (value)}
			<span class="a-chip">
				{value}
				<button type="button" aria-label="Remove {value}" onclick={() => remove(value)}>✕</button>
			</span>
		{/each}
		<input
			{id}
			class="min-w-[8rem] flex-1 bg-transparent py-1 outline-none"
			{placeholder}
			bind:value={text}
			{onkeydown}
			onfocus={() => (focused = true)}
			onblur={() => setTimeout(() => (focused = false), 120)}
		/>
	</div>
	{#if focused && (matches.length || text.trim())}
		<div class="a-card absolute left-0 right-0 top-full z-30 mt-1 !p-1.5">
			{#each matches as match (match)}
				<button
					type="button"
					class="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-[var(--a-soft)]"
					onclick={() => add(match)}>{match}</button
				>
			{/each}
			{#if text.trim() && !matches.some((m) => m.toLowerCase() === text.trim().toLowerCase())}
				<button
					type="button"
					class="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-[var(--a-soft)]"
					onclick={() => add(text)}>＋ Add “{text.trim()}”</button
				>
			{/if}
		</div>
	{/if}
</div>
