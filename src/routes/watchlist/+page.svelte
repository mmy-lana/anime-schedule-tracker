<script lang="ts">
	import { Heart, Trash2 } from 'lucide-svelte';
	import { watchlistStore } from '$lib/features/watchlist/stores/watchlist.svelte';
	import AnimeGrid from '$lib/features/anime/components/AnimeGrid.svelte';
	import Button from '$lib/components/ui/atoms/Button.svelte';
</script>

<svelte:head>
	<title>My Watchlist | AnimePulse</title>
	<meta name="description" content="Track currently airing anime by season, browse the weekly broadcast calendar, and keep a personal watchlist with live episode countdowns." />
	<link rel="canonical" href="https://anime-schedule-tracker-gold.vercel.app/watchlist" />
</svelte:head>

<div class="flex flex-col gap-8">
	<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
		<div>
			<div class="flex items-center gap-2 text-pink-500 font-mono text-xs uppercase font-bold tracking-widest">
				<Heart class="w-4 h-4" />
				<span>SAVED COLLECTION</span>
			</div>
			<h1 class="text-3xl sm:text-4xl font-black text-white font-mono uppercase tracking-wide mt-1">
				My Watchlist ({watchlistStore.items.length})
			</h1>
		</div>

		{#if watchlistStore.items.length > 0}
			<Button
				variant="danger"
				size="sm"
				onclick={() => watchlistStore.clear()}
			>
				<Trash2 class="w-4 h-4" />
				<span>CLEAR ALL</span>
			</Button>
		{/if}
	</div>

	{#if watchlistStore.items.length === 0}
		<div class="flex flex-col items-center justify-center p-16 text-center rounded-2xl bg-zinc-900/40 border border-zinc-800 gap-4">
			<div class="w-16 h-16 rounded-2xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400">
				<Heart class="w-8 h-8" />
			</div>
			<div>
				<h2 class="text-lg font-bold text-white">Your watchlist is empty</h2>
				<p class="text-zinc-400 text-sm mt-1 max-w-sm font-mono">
					Click the heart icon on any anime card to bookmark it for quick access.
				</p>
			</div>
			<a href="/" class="mt-2">
				<Button variant="primary" size="md">EXPLORE ANIME</Button>
			</a>
		</div>
	{:else}
		<AnimeGrid animeList={watchlistStore.items} />
	{/if}
</div>