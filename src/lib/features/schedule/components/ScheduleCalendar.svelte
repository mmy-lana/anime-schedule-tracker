<script lang="ts">
	import type { DayOfWeek, ScheduleDayGroup } from '$lib/features/schedule/types/schedule.types';
	import AnimeGrid from '$lib/features/anime/components/AnimeGrid.svelte';
	import { cn } from '$lib/utils/cn';

	interface Props {
		scheduleGroups: ScheduleDayGroup[];
		activeDay?: DayOfWeek | 'tba';
	}

	let { scheduleGroups = [], activeDay = $bindable('monday') }: Props = $props();

	let currentGroup = $derived(
		scheduleGroups.find((g) => g.day === activeDay) || scheduleGroups[0]
	);
</script>

<div class="flex flex-col gap-6">
	<div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-zinc-800">
		{#each scheduleGroups as group}
			{@const isActive = activeDay === group.day}
			<button
				type="button"
				onclick={() => (activeDay = group.day)}
				class={cn(
					'flex flex-col items-center px-5 py-3 rounded-xl border font-mono transition-all duration-200 cursor-pointer whitespace-nowrap min-w-[100px]',
					isActive
						? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold border-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.4)]'
						: 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800'
				)}
			>
				<span class="text-xs uppercase tracking-wider">{group.label}</span>
				<span class="text-[10px] opacity-75">{group.japaneseLabel}</span>
			</button>
		{/each}
	</div>

	{#if currentGroup}
		<div class="flex items-center justify-between border-l-4 border-pink-500 pl-4 py-1">
			<div>
				<h2 class="text-xl font-black text-white font-mono uppercase tracking-wide">
					{currentGroup.label} Schedule
				</h2>
				<p class="text-xs text-zinc-400 font-mono">
					{currentGroup.animeList.length} titles airing on this day
				</p>
			</div>
		</div>

		<AnimeGrid animeList={currentGroup.animeList} />
	{/if}
</div>