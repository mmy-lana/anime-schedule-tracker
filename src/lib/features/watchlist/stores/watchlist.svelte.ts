import type { Anime } from '$lib/features/anime/types/anime.types';

/** Minimum shape of a storable watchlist entry (REL-002). */
function isWatchlistEntry(value: unknown): value is Anime {
	if (typeof value !== 'object' || value === null) return false;
	const entry = value as Record<string, unknown>;
	return typeof entry['mal_id'] === 'number' && typeof entry['title'] === 'string';
}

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
			if (!stored) return;
			const parsed: unknown = JSON.parse(stored);
			// REL-002: localStorage is untrusted input — a syntactically valid
			// payload can still break the array contract downstream.
			if (Array.isArray(parsed) && parsed.every(isWatchlistEntry)) {
				this.items = parsed;
			} else {
				console.warn('Watchlist payload failed validation; starting empty.');
				localStorage.setItem('anime_watchlist_v1', '[]');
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