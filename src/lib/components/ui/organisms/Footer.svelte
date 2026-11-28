<script lang="ts">
	import { Tv, Heart } from 'lucide-svelte';
</script>

<footer class="w-full border-t border-zinc-800/80 bg-zinc-950/90 py-8 mt-16 text-zinc-400 text-sm">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
		<div class="flex items-center gap-2">
			<div class="w-6 h-6 rounded-md bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white">
				<Tv class="w-3.5 h-3.5" />
			</div>
			<span class="font-bold text-zinc-200 tracking-wide font-mono text-xs uppercase">
				AnimePulse © 2026
			</span>
		</div>

		<p class="text-xs text-zinc-400 flex items-center gap-1 font-mono">
			Powered by <a href="https://myanimelist.net" target="_blank" rel="noreferrer" class="text-pink-400 hover:underline inline-flex items-center min-h-6 py-1">MyAnimeList API</a> & SvelteKit
		</p>

		<div class="flex items-center gap-4 text-xs font-mono">
			<span class="flex items-center gap-1 text-zinc-400">
				Crafted with <Heart class="w-3.5 h-3.5 text-pink-500 fill-pink-500" /> for Anime Fans
			</span>
		</div>
	</div>
</footer>