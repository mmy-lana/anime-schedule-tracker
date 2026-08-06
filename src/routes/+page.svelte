<script lang="ts">
	import { Sparkles } from 'lucide-svelte';
	import type { PageData } from './$types';
	import type { Anime } from '$lib/features/anime/types/anime.types';
	import SearchBar from '$lib/components/ui/molecules/SearchBar.svelte';
	import AnimeGrid from '$lib/features/anime/components/AnimeGrid.svelte';
	import AiringTimer from '$lib/features/schedule/components/AiringTimer.svelte';
	import Badge from '$lib/components/ui/atoms/Badge.svelte';

	let { data }: { data: PageData } = $props();

	let searchResults = $state<Anime[] | null>(null);
	let isSearching = $state(false);

	let animeList = $derived(data?.animeList ?? []);
	let displayList = $derived(searchResults ?? animeList);
	let featuredAnime = $derived(animeList[0]);

	async function handleSearch(query: string) {
		if (!query.trim()) {
			searchResults = null;
			return;
		}

		isSearching = true;
		try {
			const res = await fetch(`/api/anime?q=${encodeURIComponent(query)}`);
			if (res.ok) {
				const data = await res.json();
				searchResults = data.data;
			}
		} catch (err) {
			console.error('Search error:', err);
		} finally {
			isSearching = false;
		}
	}
</script>

<svelte:head>
	<title>AnimePulse | Airing Tracker & Schedule</title>
</svelte:head>

<div class="flex flex-col gap-10">
	{#if featuredAnime}
		<section class="relative rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-900/60 p-6 sm:p-10">
			<div class="absolute inset-0 -z-10 opacity-20">
				<img
					src={featuredAnime.images.jpg.large_image_url}
					alt=""
					class="w-full h-full object-cover blur-2xl"
				/>
			</div>

			<div class="flex flex-col lg:flex-row items-center gap-8 justify-between">
				<div class="flex flex-col gap-4 max-w-2xl">
					<div class="flex items-center gap-2">
						<Badge variant="live" pulse>FEATURED TITLE</Badge>
						<Badge variant="violet">{featuredAnime.type || 'TV'}</Badge>
					</div>

					<h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
						{featuredAnime.title}
					</h1>

					{#if featuredAnime.synopsis}
						<p class="text-zinc-400 text-sm line-clamp-3 leading-relaxed">
							{featuredAnime.synopsis}
						</p>
					{/if}
				</div>

				<div class="w-full lg:w-auto min-w-[320px]">
					<AiringTimer
						targetIsoDate={featuredAnime.aired?.from || new Date(Date.now() + 86400000).toISOString()}
						title={featuredAnime.title}
					/>
				</div>
			</div>
		</section>
	{/if}

	<section class="flex flex-col gap-6">
		<div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
			<div>
				<div class="flex items-center gap-2 text-pink-500 font-mono text-xs uppercase font-bold tracking-widest">
					<Sparkles class="w-4 h-4" />
					<span>CURRENT SEASON BROADCASTS</span>
				</div>
				<h2 class="text-2xl sm:text-3xl font-black text-white font-mono uppercase tracking-wide mt-1">
					Airing This Season
				</h2>
			</div>

			<div class="w-full md:max-w-md">
				<SearchBar onSearch={handleSearch} />
			</div>
		</div>

	<AnimeGrid animeList={displayList} isLoading={isSearching} />	
</section>
</div>