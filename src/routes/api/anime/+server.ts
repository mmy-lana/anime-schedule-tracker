import { json } from '@sveltejs/kit';
import { AnimeService } from '$lib/features/anime/services/anime.service';
import type { RequestHandler } from './$types';

/**
 * Basic abuse controls for the upstream proxy (SEC-001): a short per-query
 * cache so repeat traffic does not burn upstream rate budgets, a sliding
 * per-IP window, and a hard cap on the query string.
 */
const CACHE_TTL_MS = 60_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 30;
const MAX_QUERY_LENGTH = 120;

const cache = new Map<string, { expires: number; payload: unknown }>();
const hits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
	const now = Date.now();
	const window = (hits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
	window.push(now);
	hits.set(ip, window);
	return window.length > RATE_LIMIT_MAX;
}

export const GET: RequestHandler = async ({ url, getClientAddress }) => {
	const q = (url.searchParams.get('q') || '').slice(0, MAX_QUERY_LENGTH);
	const page = parseInt(url.searchParams.get('page') || '1', 10);

	const ip = getClientAddress();
	if (isRateLimited(ip)) {
		return json({ error: 'Too many requests' }, { status: 429 });
	}

	const key = `${q}|${page}`;
	const cached = cache.get(key);
	if (cached && cached.expires > Date.now()) {
		return json(cached.payload);
	}

	const res = await AnimeService.searchAnime(q, page);
	cache.set(key, { expires: Date.now() + CACHE_TTL_MS, payload: res });
	if (cache.size > 500) {
		const oldest = cache.keys().next().value;
		if (oldest !== undefined) cache.delete(oldest);
	}
	return json(res);
};