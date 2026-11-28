<script lang="ts">
	import { Star, ArrowLeft } from 'lucide-svelte';
	import type { PageData } from './$types';
	import Badge from '$lib/components/ui/atoms/Badge.svelte';
	import WatchlistButton from '$lib/features/watchlist/components/WatchlistButton.svelte';
	import AiringTimer from '$lib/features/schedule/components/AiringTimer.svelte';
	import { formatScore, formatAirTimeJST } from '$lib/utils/formatters';

	let { data }: { data: PageData } = $props();
	let anime = $derived(data.anime);
</script>

<svelte:head>
	<title>{anime.title} | AnimePulse</title>
	<meta name="description" content={`${anime.title} — broadcast schedule, next-episode countdown and details on AnimePulse.`} />
	<link rel="canonical" href={`https://anime-schedule-tracker-gold.vercel.app/anime/${anime.mal_id}`} />
	<meta property="og:type" content="video.tv_show" />
	<meta property="og:title" content={`${anime.title} | AnimePulse`} />
	<meta property="og:description" content={`${anime.title} — broadcast schedule, next-episode countdown and details on AnimePulse.`} />
	<meta property="og:url" content={`https://anime-schedule-tracker-gold.vercel.app/anime/${anime.mal_id}`} />
	{#if anime.images.jpg.large_image_url}
		<meta property="og:image" content={anime.images.jpg.large_image_url} />
	{/if}
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={`${anime.title} | AnimePulse`} />
</svelte:head>

<div class="flex flex-col gap-8">
	<a
		href="/"
		class="inline-flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-pink-400 transition-colors w-fit"
	>
		<ArrowLeft class="w-4 h-4" />
		<span>BACK TO EXPLORE</span>
	</a>

	<div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
		<div class="flex flex-col gap-4">
			<div class="relative aspect-[3/4] rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl bg-zinc-950">
				<img
					src={anime.images.webp?.large_image_url || anime.images.jpg.large_image_url}
					alt={anime.title}
					width="500"
					height="700"
					fetchpriority="high"
					class="w-full h-full object-cover"
				/>
			</div>

			<WatchlistButton {anime} size="lg" class="w-full" />
		</div>

		<div class="md:col-span-2 lg:col-span-3 flex flex-col gap-6">
			<div>
				<div class="flex flex-wrap items-center gap-2 mb-3">
					{#if anime.airing}
						<Badge variant="live" pulse>CURRENTLY AIRING</Badge>
					{:else}
						<Badge variant="outline">{anime.status || 'Finished'}</Badge>
					{/if}
					<Badge variant="violet">{anime.type || 'TV'}</Badge>
				</div>

				<h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
					{anime.title}
				</h1>

				{#if anime.title_japanese}
					<p class="text-sm text-zinc-500 font-mono mt-1">{anime.title_japanese}</p>
				{/if}
			</div>

			<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
				<div class="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col">
					<span class="text-[10px] text-zinc-500 font-mono uppercase">Score</span>
					<div class="flex items-center gap-1.5 mt-1 text-yellow-400 font-bold text-lg font-mono">
						<Star class="w-4 h-4 fill-yellow-400" />
						<span>{formatScore(anime.score)}</span>
					</div>
				</div>

				<div class="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col">
					<span class="text-[10px] text-zinc-500 font-mono uppercase">Episodes</span>
					<span class="text-lg font-bold text-zinc-100 font-mono mt-1">
						{anime.episodes || '?'}
					</span>
				</div>

				<div class="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col">
					<span class="text-[10px] text-zinc-500 font-mono uppercase">Season</span>
					<span class="text-sm font-bold text-zinc-100 uppercase font-mono mt-1">
						{anime.season || 'N/A'} {anime.year || ''}
					</span>
				</div>

				<div class="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col">
					<span class="text-[10px] text-zinc-500 font-mono uppercase">Broadcast</span>
					<span class="text-xs font-bold text-pink-400 font-mono mt-1 line-clamp-1">
						{formatAirTimeJST(anime.aired?.from)}
					</span>
				</div>
			</div>

			{#if anime.airing && anime.aired?.from}
				<!-- `aired.from` already carries the next broadcast slot (BUILD-003),
				     so the card counts down to the real next episode. -->
				<AiringTimer targetIsoDate={anime.aired.from} scheduleNote={anime.broadcast?.string ?? undefined} />
			{/if}

			{#if anime.synopsis}
				<div class="flex flex-col gap-2">
					<h2 class="text-sm font-mono font-bold text-zinc-300 uppercase tracking-wider">Synopsis</h2>
					<p class="text-zinc-300 text-sm leading-relaxed whitespace-pre-line bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/60">
						{anime.synopsis}
					</p>
				</div>
			{/if}

			{#if anime.genres && anime.genres.length > 0}
				<div class="flex flex-col gap-2">
					<h2 class="text-sm font-mono font-bold text-zinc-300 uppercase tracking-wider">Genres</h2>
					<div class="flex flex-wrap gap-2">
						{#each anime.genres as genre}
							<Badge variant="cyan" size="md">{genre.name}</Badge>
						{/each}
					</div>
				</div>
			{/if}
		</div>
	</div>
</div>