<script lang="ts">
	import type { IconType } from '$lib';

	export let kind: IconType,
		classes = '',
		onClick = () => {
			console.log('yes clicked this icon ', kind);
		};
</script>

{#if kind}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<img
		src="/images/{kind}.svg"
		alt="{kind} icon"
		class="cursor-pointer {classes}"
		on:click={onClick}
	/>
{/if}
