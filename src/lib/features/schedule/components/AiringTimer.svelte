<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { Radio } from 'lucide-svelte';
	import { getTimeRemaining } from '$lib/utils/formatters';

	interface Props {
		/** ISO timestamp of the moment the next episode airs. */
		targetIsoDate: string;
		/** Optional context line, e.g. the episode number. Never the page title. */
		caption?: string;
		/** Optional broadcast slot, e.g. `Mondays · 23:30 JST`. */
		scheduleNote?: string;
	}

	let { targetIsoDate, caption, scheduleNote }: Props = $props();

	let tick = $state(0);
	let timer: ReturnType<typeof setInterval>;

	onMount(() => {
		timer = setInterval(() => {
			tick += 1;
		}, 1000);
	});

	onDestroy(() => {
		if (timer) clearInterval(timer);
	});

	let remaining = $derived.by(() => {
		tick;
		return getTimeRemaining(targetIsoDate);
	});

	/**
	 * Per-unit cells rather than four hand-repeated blocks: one place to change
	 * the treatment, and the digit width is pinned by `tabular-nums` so the card
	 * never reflows as the seconds tick.
	 */
	let units = $derived([
		{ key: 'days', label: 'Days', value: remaining.days, accent: false },
		{ key: 'hours', label: 'Hours', value: remaining.hours, accent: false },
		{ key: 'minutes', label: 'Mins', value: remaining.minutes, accent: false },
		{ key: 'seconds', label: 'Secs', value: remaining.seconds, accent: true }
	]);

	/** Spoken summary; the grid is announced once, never on every tick. */
	let spokenCountdown = $derived.by(() => {
		if (remaining.isAiringNow) return 'The episode is airing now.';
		if (remaining.hasAired) return 'The episode has aired.';

		const parts: string[] = [];
		if (remaining.days > 0) parts.push(`${remaining.days} day${remaining.days === 1 ? '' : 's'}`);
		if (remaining.days > 0 || remaining.hours > 0)
			parts.push(`${remaining.hours} hour${remaining.hours === 1 ? '' : 's'}`);
		parts.push(`${remaining.minutes} minute${remaining.minutes === 1 ? '' : 's'}`);

		return `Next episode airs in ${parts.join(', ')}.`;
	});
</script>

<section
	class="flex w-full min-w-0 flex-col gap-3 rounded-2xl border border-pink-500/25 bg-zinc-900/70
		p-4 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.06)] sm:gap-4 sm:p-5
		md:flex-row md:items-center md:justify-between"
	aria-label="Next episode countdown"
>
	<!-- Text block shrinks, digits do not: the reverse of this is what crushed the
	     label into a three-line sliver while the digit cluster overflowed the card. -->
	<div class="flex min-w-0 flex-col gap-1 md:flex-1">
		<p
			class="flex min-w-0 items-center gap-2 font-mono text-[10px] font-bold uppercase
				tracking-[0.16em] text-pink-300"
		>
			<Radio class="h-3.5 w-3.5 shrink-0 animate-pulse" aria-hidden="true" />
			<span class="truncate">Next episode</span>
		</p>

		{#if caption}
			<p class="min-w-0 truncate text-sm font-semibold text-zinc-200">{caption}</p>
		{/if}

		{#if scheduleNote}
			<p class="min-w-0 truncate font-mono text-[10px] uppercase tracking-[0.1em] text-zinc-400">
				{scheduleNote}
			</p>
		{/if}
	</div>

	{#if remaining.isAiringNow}
		<p
			class="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2
				text-sm font-bold uppercase tracking-[0.12em] text-rose-200"
		>
			<span class="h-2 w-2 shrink-0 animate-pulse rounded-full bg-rose-400" aria-hidden="true"
			></span>
			Airing now
		</p>
	{:else if remaining.hasAired}
		<p
			class="rounded-xl border border-zinc-700/70 bg-zinc-950/60 px-3 py-2 text-sm font-semibold
				text-zinc-400"
		>
			Episode has aired
		</p>
	{:else}
		<div
			class="grid shrink-0 grid-cols-4 gap-1.5 sm:gap-2"
			role="group"
			aria-label={spokenCountdown}
			aria-live="off"
		>
			{#each units as unit (unit.key)}
				<div
					class="flex min-w-0 flex-col items-center rounded-xl border bg-zinc-950/70 px-1 py-2
						sm:py-3 md:min-w-14 {unit.accent ? 'border-pink-400/60' : 'border-zinc-700/80'}"
				>
					<span
						class="font-mono text-xl font-black leading-none tabular-nums sm:text-2xl
							{unit.accent ? 'text-pink-300' : 'text-zinc-50'}"
					>
						{String(unit.value).padStart(2, '0')}
					</span>
					<span
						class="mt-1 text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-400
							sm:text-[10px]"
					>
						{unit.label}
					</span>
				</div>
			{/each}
		</div>
	{/if}
</section>
