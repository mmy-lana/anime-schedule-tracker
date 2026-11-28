<script lang="ts">
	import { Sparkles } from 'lucide-svelte';
	import type { PageData } from './$types';
	import type { Anime } from '$lib/features/anime/types/anime.types';
	import SearchBar from '$lib/components/ui/molecules/SearchBar.svelte';
	import AnimeGrid from '$lib/features/anime/components/AnimeGrid.svelte';
	import AiringTimer from '$lib/features/schedule/components/AiringTimer.svelte';
	import Badge from '$lib/components/ui/atoms/Badge.svelte';
	import { getNextAiringDate } from '$lib/utils/formatters';

	let { data }: { data: PageData } = $props();

	let searchResults = $state<Anime[] | null>(null);
	let isSearching = $state(false);
	let searchError = $state(false);
	let lastQuery = $state('');

	let animeList = $derived(data?.animeList ?? []);
	let displayList = $derived(searchResults ?? animeList);
	let featuredAnime = $derived(animeList[0]);

	/**
	 * The countdown counts down to the next *broadcast slot* rather than the
	 * series start date, which for a currently airing show is in the past and
	 * would leave the card permanently reading "Episode has aired".
	 */
	let featuredNextAiring = $derived.by(() => {
		const anime = featuredAnime;
		if (!anime) return new Date(Date.now() + 86400000).toISOString();
		// A known broadcast slot is authoritative; without one, trust the
		// upstream date rather than shifting an already-computed slot a week on.
		return anime.broadcast?.day
			? getNextAiringDate(anime.broadcast.day, anime.broadcast.time, anime.aired?.from)
			: (anime.aired?.from ?? new Date(Date.now() + 86400000).toISOString());
	});

	let featuredScheduleNote = $derived.by(() => {
		const day = featuredAnime?.broadcast?.day;
		if (!day) return undefined;
		const time = featuredAnime?.broadcast?.time;
		return time ? `${day} · ${time} JST` : `${day} · JST`;
	});

	async function handleSearch(query: string) {
		if (!query.trim()) {
			searchResults = null;
			searchError = false;
			return;
		}

		lastQuery = query;
		isSearching = true;
		searchError = false;
		try {
			const res = await fetch(`/api/anime?q=${encodeURIComponent(query)}`);
			if (res.ok) {
				const data = await res.json();
				searchResults = data.data;
			} else {
				// UI-002: a failed search is visibly distinct from "no matches".
				searchError = true;
			}
		} catch (err) {
			console.error('Search error:', err);
			searchError = true;
		} finally {
			isSearching = false;
		}
	}
</script>

<svelte:head>
	<title>AnimePulse | Airing Tracker & Schedule</title>
	<meta name="description" content="Track currently airing anime by season, browse the weekly broadcast calendar, and keep a personal watchlist with live episode countdowns." />
	<link rel="canonical" href="https://anime-schedule-tracker-gold.vercel.app/" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="AnimePulse | Airing Tracker & Schedule" />
	<meta property="og:description" content="Track currently airing anime by season, browse the weekly broadcast calendar, and keep a personal watchlist with live episode countdowns." />
	<meta property="og:url" content="https://anime-schedule-tracker-gold.vercel.app/" />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content="AnimePulse | Airing Tracker & Schedule" />
	<meta name="twitter:description" content="Track currently airing anime by season, browse the weekly broadcast calendar, and keep a personal watchlist with live episode countdowns." />
</svelte:head>

<div class="flex flex-col gap-10">
	{#if featuredAnime}
		<section class="relative rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-900/60 p-6 sm:p-10">
			<div class="absolute inset-0 -z-10 opacity-20">
				<img
					src={featuredAnime.images.jpg.large_image_url}
					alt=""
					width="500"
					height="700"
					loading="lazy"
					aria-hidden="true"
					class="w-full h-full object-cover blur-2xl"
				/>
			</div>

			<div class="flex flex-col lg:flex-row items-center gap-8 justify-between">
				<div class="flex min-w-0 flex-1 flex-col gap-4 lg:max-w-2xl">
					<div class="flex items-center gap-2">
						<Badge variant="live" pulse>FEATURED TITLE</Badge>
						<Badge variant="violet">{featuredAnime.type || '—'}</Badge>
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

				<!-- The hero already carries the title as its h1; repeating it inside the
				     countdown duplicated the heading and squeezed the digits. -->
				<div class="w-full min-w-0 shrink-0 lg:w-80">
					<AiringTimer targetIsoDate={featuredNextAiring} scheduleNote={featuredScheduleNote} />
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

	{#if data?.degraded}
		<p class="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
			Live catalog data is temporarily unavailable — showing bundled demo titles instead.
		</p>
	{/if}

	{#if searchError}
		<div
			role="alert"
			class="flex flex-wrap items-center gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
		>
			<span>Search is unavailable right now.</span>
			<button
				type="button"
				class="rounded-lg border border-red-400/50 px-3 py-1 font-semibold text-red-100 hover:bg-red-500/20"
				onclick={() => handleSearch(lastQuery)}
			>
				Retry
			</button>
		</div>
	{/if}

	<AnimeGrid animeList={displayList} isLoading={isSearching} />	
</section>
</div>