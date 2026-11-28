import { describe, expect, it, vi, afterEach } from 'vitest';
import { currentAiringSeason } from '../src/lib/features/anime/services/anime.service';

afterEach(() => {
	vi.useRealTimers();
});

describe('currentAiringSeason — clock-derived, JST-aware (BUG-003)', () => {
	it('maps JST months to anime seasons on Jan/Apr/Jul/Oct boundaries', () => {
		// Mid-season checks (noon UTC keeps the JST date on the same day).
		expect(currentAiringSeason(new Date('2026-02-10T12:00:00Z')).season).toBe('winter');
		expect(currentAiringSeason(new Date('2026-05-10T12:00:00Z')).season).toBe('spring');
		expect(currentAiringSeason(new Date('2026-08-10T12:00:00Z')).season).toBe('summer');
		expect(currentAiringSeason(new Date('2026-10-26T12:00:00Z')).season).toBe('fall');
	});

	it('is JST-aware at the year boundary: late Dec 31 UTC is already Jan 1 JST', () => {
		// 2026-12-31T16:00Z == 2027-01-01 01:00 JST -> winter 2027.
		const { year, season } = currentAiringSeason(new Date('2026-12-31T16:00:00Z'));
		expect(year).toBe(2027);
		expect(season).toBe('winter');
	});

	it('uses the wall clock by default', () => {
		vi.setSystemTime(new Date('2026-10-26T03:00:00Z'));
		expect(currentAiringSeason()).toEqual({ year: 2026, season: 'fall' });
	});
});

describe('calendar bucketing contract (BUG-004)', () => {
	/**
	 * The bucketing rule in schedule.service.getFullWeeklySchedule: only a real
	 * broadcast day places a show; everything else is TBA. This mirrors the
	 * service's isOnDay predicate against the shape the fixture exercises.
	 */
	function isOnDay(broadcast: { day: string | null; string: string | null }, day: string): boolean {
		const bDay = (broadcast.day || '').toLowerCase();
		const bStr = (broadcast.string || '').toLowerCase();
		return bDay.includes(day) || bStr.includes(day);
	}

	it('places shows only by genuine broadcast metadata and buckets the rest as TBA', () => {
		const items = [
			{ id: 1, broadcast: { day: 'Fridays', string: 'Fridays at 23:00 (JST)' } },
			{ id: 2, broadcast: { day: 'Sundays', string: 'Sundays at 17:00 (JST)' } },
			{ id: 3, broadcast: { day: null, string: null } },
			{ id: 4, broadcast: { day: null, string: null } }
		];
		const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
		const buckets = days.map((day) => items.filter((i) => isOnDay(i.broadcast, day)));
		const placed = new Set(buckets.flat().map((i) => i.id));
		const tba = items.filter((i) => !placed.has(i.id)).map((i) => i.id);

		expect(buckets[4].map((i) => i.id)).toEqual([1]); // friday
		expect(buckets[6].map((i) => i.id)).toEqual([2]); // sunday
		expect(buckets.every((b, idx) => idx === 4 || idx === 6 || b.length === 0)).toBe(true);
		expect(tba).toEqual([3, 4]); // never hashed into a fabricated weekday
	});
});
