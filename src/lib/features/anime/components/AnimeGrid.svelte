<script lang="ts">
	import type { Anime } from '$lib/features/anime/types/anime.types';
	import AnimeCard from '$lib/features/anime/components/AnimeCard.svelte';

	interface Props {
		animeList: Anime[];
		isLoading?: boolean;
	}

	let { animeList = [], isLoading = false }: Props = $props();
</script>

{#if isLoading}
	<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
		{#each Array(10) as _}
			<div class="rounded-2xl bg-zinc-900/60 border border-zinc-800/80 aspect-[3/4] animate-pulse"></div>
		{/each}
	</div>
{:else if animeList.length === 0}
	<div class="p-12 text-center rounded-2xl bg-zinc-900/40 border border-zinc-800/80 my-8">
		<p class="text-zinc-400 text-sm font-mono">No anime titles found matching your search.</p>
	</div>
{:else}
	<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
		{#each animeList as anime (anime.mal_id)}
			<AnimeCard {anime} />
		{/each}
	</div>
{/if}