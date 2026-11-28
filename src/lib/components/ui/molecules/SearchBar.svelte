<script lang="ts">
	import { Search, X } from 'lucide-svelte';
	import { cn } from '$lib/utils/cn';

	interface Props {
		value?: string;
		placeholder?: string;
		class?: string;
		onSearch?: (value: string) => void;
	}

	let { value = $bindable(''), placeholder = 'Search anime, genres, studios...', class: className = '', onSearch }: Props = $props();

	let debounceTimer: ReturnType<typeof setTimeout>;

	function handleInput(e: Event) {
		const val = (e.target as HTMLInputElement).value;
		value = val;
		clearTimeout(debounceTimer);
		debounceTimer = setTimeout(() => {
			onSearch?.(val);
		}, 300);
	}

	function handleClear() {
		value = '';
		onSearch?.('');
	}
</script>

<div class={cn('relative w-full group', className)}>
	<div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-pink-500 transition-colors">
		<Search class="w-4 h-4" />
	</div>

	<input
		type="text"
		aria-label="Search anime"
		{value}
		oninput={handleInput}
		{placeholder}
		class="w-full pl-10 pr-10 py-2.5 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-pink-500/80 focus:ring-2 focus:ring-pink-500/20 shadow-inner transition-all duration-200"
	/>

	{#if value}
		<button
			type="button"
			onclick={handleClear}
			class="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-white transition-colors"
			aria-label="Clear search"
		>
			<X class="w-4 h-4" />
		</button>
	{/if}
</div>