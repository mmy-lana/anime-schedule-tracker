<script lang="ts">
	import { Heart } from 'lucide-svelte';
	import type { Anime } from '$lib/features/anime/types/anime.types';
	import { watchlistStore } from '$lib/features/watchlist/stores/watchlist.svelte';
	import { cn } from '$lib/utils/cn';

	interface Props {
		anime: Anime;
		size?: 'sm' | 'md' | 'lg';
		class?: string;
	}

	let { anime, size = 'md', class: className = '' }: Props = $props();

	let isSaved = $derived(watchlistStore.has(anime.mal_id));

	function handleToggle(e: Event) {
		e.preventDefault();
		e.stopPropagation();
		watchlistStore.toggle(anime);
	}

	const sizeMap = {
		sm: 'p-1.5 w-8 h-8',
		md: 'p-2 w-10 h-10',
		lg: 'p-3 w-12 h-12'
	};

	const iconSizeMap = {
		sm: 'w-4 h-4',
		md: 'w-5 h-5',
		lg: 'w-6 h-6'
	};
</script>

<button
	type="button"
	onclick={handleToggle}
	title={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
	aria-label={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
	class={cn(
		'rounded-xl backdrop-blur-md transition-all duration-200 flex items-center justify-center cursor-pointer active:scale-90 border',
		isSaved
			? 'bg-rose-500/20 border-rose-500/60 text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]'
			: 'bg-zinc-900/80 border-zinc-700/80 text-zinc-400 hover:text-white hover:bg-zinc-800',
		sizeMap[size],
		className
	)}
>
	<Heart class={cn(iconSizeMap[size], isSaved ? 'fill-rose-500 animate-bounce' : '')} />
</button>