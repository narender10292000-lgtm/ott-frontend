<script lang="ts">
	import type { MoviesMeta } from '$lib/api';

	let { pagination, onpage }: { pagination: MoviesMeta | null; onpage: (page: number) => void } =
		$props();
</script>

{#if pagination && pagination.total_pages > 1}
	<nav class="mt-5 flex items-center justify-between text-sm" aria-label="Pages">
		<span class="a-muted">
			Page {pagination.current_page} of {pagination.total_pages} · {pagination.total_count} in all
		</span>
		<div class="flex gap-2">
			<button
				type="button"
				class="a-btn a-btn-ghost a-btn-sm"
				disabled={pagination.current_page <= 1}
				onclick={() => onpage(pagination.current_page - 1)}>← Previous</button
			>
			<button
				type="button"
				class="a-btn a-btn-ghost a-btn-sm"
				disabled={pagination.current_page >= pagination.total_pages}
				onclick={() => onpage(pagination.current_page + 1)}>Next →</button
			>
		</div>
	</nav>
{/if}
