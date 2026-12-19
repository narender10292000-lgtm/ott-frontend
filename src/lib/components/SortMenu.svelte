<script lang="ts">
	import { fly } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';

	// A ticket-style dropdown used instead of the browser's own <select> menu.
	// Keyboard: Enter/Space/↓ opens, ↑/↓ moves, Enter picks, Esc or Tab closes.
	let {
		value = $bindable(),
		options,
		label = 'Sort'
	}: { value: string; options: { key: string; label: string }[]; label?: string } = $props();

	let isOpen = $state(false);
	let activeIndex = $state(0);
	let root: HTMLDivElement | undefined = $state();
	let trigger: HTMLButtonElement | undefined = $state();

	const selected = $derived(options.find((option) => option.key === value) ?? options[0]);
	const menuId = `sort-menu-${Math.random().toString(36).slice(2, 8)}`;

	const open = () => {
		activeIndex = Math.max(
			options.findIndex((option) => option.key === value),
			0
		);
		isOpen = true;
	};

	const close = (focusTrigger = false) => {
		isOpen = false;
		if (focusTrigger) trigger?.focus();
	};

	const pick = (key: string) => {
		value = key;
		close(true);
	};

	const onTriggerKeydown = (event: KeyboardEvent) => {
		if (!isOpen && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
			event.preventDefault();
			open();
			return;
		}
		if (!isOpen) return;
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			activeIndex = (activeIndex + 1) % options.length;
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			activeIndex = (activeIndex - 1 + options.length) % options.length;
		} else if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			pick(options[activeIndex].key);
		} else if (event.key === 'Escape') {
			event.preventDefault();
			close(true);
		} else if (event.key === 'Tab') {
			close();
		}
	};

	const onWindowClick = (event: MouseEvent) => {
		if (isOpen && root && !root.contains(event.target as Node)) close();
	};
</script>

<svelte:window onclick={onWindowClick} />

<div class="relative flex shrink-0 items-center gap-2" bind:this={root}>
	<span class="ticket-label hidden text-ink-faint sm:inline" id="{menuId}-label">{label}</span>
	<button
		bind:this={trigger}
		type="button"
		class="ticket-toggle flex items-center gap-2 text-ink {isOpen ? 'border-ink-faint' : ''}"
		aria-haspopup="listbox"
		aria-expanded={isOpen}
		aria-controls={menuId}
		aria-labelledby="{menuId}-label {menuId}-value"
		onclick={() => (isOpen ? close() : open())}
		onkeydown={onTriggerKeydown}
	>
		<span id="{menuId}-value">{selected?.label}</span>
		<svg
			class="h-3 w-3 transition-transform duration-200 {isOpen ? 'rotate-180' : ''}"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			aria-hidden="true"
		>
			<path d="M4 6l4 4 4-4" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	</button>

	{#if isOpen}
		<ul
			id={menuId}
			role="listbox"
			aria-labelledby="{menuId}-label"
			class="ticket ticket-paper absolute right-0 top-full z-40 mt-2 w-48 flex-col p-1.5 shadow-lift"
			transition:fly={{ y: -6, duration: 180, easing: quintOut }}
		>
			<li class="ticket-label px-3 pb-1.5 pt-1 text-paper-muted" role="presentation">
				{label} by
			</li>
			{#each options as option, index (option.key)}
				<li
					role="option"
					aria-selected={option.key === value}
					class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-small font-semibold {index ===
					activeIndex
						? 'bg-on-paper/[0.07]'
						: ''}"
					onclick={() => pick(option.key)}
					onkeydown={() => {}}
					onmouseenter={() => (activeIndex = index)}
				>
					{option.label}
					{#if option.key === value}
						<svg
							class="h-3.5 w-3.5"
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							stroke-width="2.2"
							aria-hidden="true"
						>
							<path d="M3.5 8.5l3 3 6-7" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>
