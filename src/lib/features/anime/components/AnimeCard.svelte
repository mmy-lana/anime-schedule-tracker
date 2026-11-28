<script lang="ts">
	import { Star, Clock } from 'lucide-svelte';
	import type { Anime } from '$lib/features/anime/types/anime.types';
	import Badge from '$lib/components/ui/atoms/Badge.svelte';
	import WatchlistButton from '$lib/features/watchlist/components/WatchlistButton.svelte';
	import { formatScore, formatEpisodeNumber, formatCountdownString, formatAirTimeJST } from '$lib/utils/formatters';

	interface Props {
		anime: Anime;
	}

	let { anime }: Props = $props();

	let countdownText = $derived(
		anime.airing
			? formatCountdownString(anime.aired?.from)
			: formatAirTimeJST(anime.aired?.from)
	);
</script>

<div class="cv-auto group relative flex flex-col rounded-2xl bg-zinc-900/70 border border-zinc-800/80 overflow-hidden hover:border-pink-500/50 hover:border-pink-500/80 transition-colors duration-200">
	<div class="relative aspect-[3/4] w-full overflow-hidden bg-zinc-950">
		<img
			src={anime.images.webp?.large_image_url || anime.images.jpg.large_image_url || anime.images.jpg.image_url}
			alt={anime.title}
			width="450"
			height="600"
			loading="lazy"
			class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
		/>

		<div class="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent"></div>

		<div class="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
			{#if anime.airing}
				<Badge variant="live" pulse size="sm">AIRING</Badge>
			{:else}
				<Badge variant="outline" size="sm">{anime.type || 'TV'}</Badge>
			{/if}

			<WatchlistButton {anime} size="sm" />
		</div>

		{#if anime.airing}
			<div class="absolute top-12 left-3 flex items-center gap-1.5 px-2 py-0.5 rounded bg-zinc-950/90 border border-pink-500/40 text-pink-300 text-[10px] font-mono font-bold">
				<Clock class="w-3 h-3 text-pink-400" />
				<span>{countdownText}</span>
			</div>
		{/if}

		{#if anime.score}
			<div class="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-950/90 border border-yellow-400/30 text-yellow-400 text-xs font-bold font-mono">
				<Star class="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
				<span>{formatScore(anime.score)}</span>
			</div>
		{/if}

		<div class="absolute bottom-3 right-3 px-2 py-1 rounded-md bg-zinc-950/90 text-[10px] text-zinc-300 font-mono">
			{formatEpisodeNumber(anime.episodes)}
		</div>
	</div>

	<div class="p-4 flex flex-col justify-between flex-grow gap-3">
		<div>
			<a href="/anime/{anime.mal_id}" class="hover:text-pink-400 transition-colors block py-1 -my-1">
				<h3 class="font-bold text-sm text-zinc-100 line-clamp-2 leading-snug">
					{anime.title}
				</h3>
			</a>
			{#if anime.title_japanese}
				<p class="text-[11px] text-zinc-400 line-clamp-1 font-mono mt-0.5">
					{anime.title_japanese}
				</p>
			{/if}
		</div>

		{#if anime.genres && anime.genres.length > 0}
			<div class="flex flex-wrap gap-1.5">
				{#each anime.genres.slice(0, 3) as genre}
					<span class="px-2 py-0.5 rounded bg-zinc-800/80 text-[10px] text-zinc-400 font-mono border border-zinc-700/50">
						{genre.name}
					</span>
				{/each}
			</div>
		{/if}
	</div>
</div>