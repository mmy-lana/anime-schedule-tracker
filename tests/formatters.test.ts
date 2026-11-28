import { describe, expect, it, vi, afterEach } from 'vitest';
import {
	getNextAiringDate,
	formatEpisodeNumber,
	formatScore,
	formatCompactNumber
} from '../src/lib/utils/formatters';

afterEach(() => {
	vi.useRealTimers();
});

describe('getNextAiringDate — JST conversion and week rollover', () => {
	it('computes the next same-week JST slot in UTC', () => {
		// 2026-01-05 is a Monday. 09:00 UTC -> 18:00 JST Monday.
		vi.setSystemTime(new Date('2026-01-05T09:00:00Z'));
		const next = getNextAiringDate('wednesday', '21:00');
		// Wednesday 21:00 JST == Wednesday 12:00 UTC.
		expect(next).toBe('2026-01-07T12:00:00.000Z');
	});

	it('rolls to next week when today is the day but the JST slot has passed', () => {
		// 2026-01-07 is a Wednesday; 15:00 UTC == 00:00 JST Thursday... use an
		// explicit late-Wednesday-JST moment: 2026-01-07T08:00Z == 17:00 JST.
		vi.setSystemTime(new Date('2026-01-07T08:00:00Z'));
		const next = getNextAiringDate('wednesday', '21:00');
		// Same JST day but 17:00 < 21:00 -> today still.
		expect(next).toBe('2026-01-07T12:00:00.000Z');

		// 2026-01-07T13:00Z == 22:00 JST — the 21:00 slot has passed.
		vi.setSystemTime(new Date('2026-01-07T13:00:00Z'));
		expect(getNextAiringDate('wednesday', '21:00')).toBe('2026-01-14T12:00:00.000Z');
	});

	it('crosses the JST date boundary (late UTC evening is already tomorrow in JST)', () => {
		// 2026-01-05T16:00Z == 2026-01-06 01:00 JST (Tuesday).
		vi.setSystemTime(new Date('2026-01-05T16:00:00Z'));
		const next = getNextAiringDate('tuesday', '21:00');
		// Tuesday 21:00 JST of the JST week == 2026-01-06T12:00Z.
		expect(next).toBe('2026-01-06T12:00:00.000Z');
	});

	it('falls back to the start-date weekday and finally to tomorrow', () => {
		vi.setSystemTime(new Date('2026-01-05T09:00:00Z'));
		// 2026-01-04 is a Sunday -> next Sunday 23:00 JST default.
		const fromStart = getNextAiringDate(null, null, '2026-01-04T00:00:00Z');
		expect(fromStart).toBe('2026-01-11T14:00:00.000Z');

		const tomorrow = getNextAiringDate(null, null, null);
		expect(tomorrow).toBe('2026-01-06T09:00:00.000Z');
	});
});

describe('formatters', () => {
	it('formatEpisodeNumber pads and guards', () => {
		expect(formatEpisodeNumber(5)).toBe('EP 05');
		expect(formatEpisodeNumber('7')).toBe('EP 07');
		expect(formatEpisodeNumber(null)).toBe('EP ?');
	});

	it('formatScore guards nulls', () => {
		expect(formatScore(9.32)).toBe('9.32');
		expect(formatScore(null)).toBe('N/A');
	});

	it('formatCompactNumber abbreviates', () => {
		expect(formatCompactNumber(420000)).toBe('420K');
		expect(formatCompactNumber(null)).toBe('0');
	});
});
