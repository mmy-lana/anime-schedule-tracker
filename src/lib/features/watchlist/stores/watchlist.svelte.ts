import type { Anime } from '$lib/features/anime/types/anime.types';

class WatchlistStore {
	items = $state<Anime[]>([]);

	constructor() {
		if (typeof window !== 'undefined') {
			this.loadFromStorage();
		}
	}

	private loadFromStorage() {
		try {
			const stored = localStorage.getItem('anime_watchlist_v1');
			if (stored) {
				this.items = JSON.parse(stored);
			}
		} catch (err) {
			console.error('Failed to load watchlist:', err);
		}
	}

	private saveToStorage() {
		if (typeof window === 'undefined') return;
		try {
			localStorage.setItem('anime_watchlist_v1', JSON.stringify(this.items));
		} catch (err) {
			console.error('Failed to save watchlist:', err);
		}
	}

	has(id: number): boolean {
		return this.items.some((item) => item.mal_id === id);
	}

	toggle(anime: Anime) {
		if (this.has(anime.mal_id)) {
			this.items = this.items.filter((item) => item.mal_id !== anime.mal_id);
		} else {
			this.items = [...this.items, anime];
		}
		this.saveToStorage();
	}

	remove(id: number) {
		this.items = this.items.filter((item) => item.mal_id !== id);
		this.saveToStorage();
	}

	clear() {
		this.items = [];
		this.saveToStorage();
	}
}

export const watchlistStore = new WatchlistStore();