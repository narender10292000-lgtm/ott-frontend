<script lang="ts">
	type Movie = {
		title: string;
		genre?: string;
		description: string;
		release_date: string;
		ott_release_date: string;
		director: string;
		music_director: string;
		cast: string[] | { [key: string]: string };
		images?: {
			poster?: string;
			still1?: string;
			still2?: string;
		};
	};

	export let movie: Movie;
	export let ottLogos: string[] = [];
	export let isActive = false;

	const formatDate = (dateValue: string) => {
		const date = new Date(dateValue);
		if (Number.isNaN(date.getTime())) return dateValue;
		return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
	};
</script>

<article
	class={`group relative flex cursor-pointer items-center gap-2 rounded-2xl border p-2 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.99] sm:gap-3 sm:p-2.5 ${
		isActive
			? 'border-transparent bg-[#23232b] shadow-[0_10px_24px_rgba(0,0,0,0.42)]'
			: 'border-[#2a2a32] bg-black/20 backdrop-blur-sm hover:border-[#3a3a45] hover:bg-black/40 hover:shadow-[0_10px_22px_rgba(0,0,0,0.35)]'
	}`}
>
	<div
		class="relative flex h-[72px] w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#2a2a36] bg-gradient-to-b from-[#2c2c3a] to-[#18181f] text-base font-black tracking-tight text-[#e8a145] sm:h-[84px] sm:w-16"
	>
		{#if movie.images?.poster}
			<img
				src={movie.images.poster}
				alt={movie.title}
				loading="lazy"
				decoding="async"
				class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
			/>
		{:else}
			{movie.title.slice(0, 2).toUpperCase()}
		{/if}
	</div>

	<div
		class="pointer-events-none absolute inset-0 z-10 flex items-end rounded-2xl bg-gradient-to-t from-black/80 via-black/60 to-transparent px-3 pb-2.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
	>
		<p class="line-clamp-2 text-[10px] leading-relaxed text-[#a0a0b8] sm:text-[11px]">
			{movie.description}
		</p>
	</div>

	<div class="min-w-0 flex-1">
		<div class="flex items-center gap-2">
			<h3
				class="min-w-0 flex-1 truncate text-[13px] font-semibold leading-snug text-[#eeeef8] sm:text-sm"
			>
				{movie.title}
			</h3>
			{#if movie.genre}
				<span
					class="shrink-0 rounded-full border border-[#35354a] bg-[#151522] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#b7b9d3]"
				>
					{movie.genre}
				</span>
			{/if}
		</div>
		<p class="mt-0.1 truncate text-[10px] sm:text-[11px]">
			Starring - {(Array.isArray(movie.cast) ? movie.cast : Object.values(movie.cast)).join(' • ')}
		</p>
		<p class="truncate text-[9px] text-[#c4c4e0] sm:text-[10px]">
			Director - {movie.director}
		</p>
		<div class="mt-1 flex items-center gap-1.5 sm:mt-2.5">
			{#each ottLogos as ott}
				<img
					src="/{ott}.png"
					alt={ott}
					loading="lazy"
					decoding="async"
					class="h-3.5 w-3.5 rounded-sm object-contain opacity-90"
				/>
			{/each}
			<span class="ml-auto text-[9px] tabular-nums text-[#e8a145] sm:text-[10px]"
				>{formatDate(movie.ott_release_date)}</span
			>
		</div>
	</div>
</article>
