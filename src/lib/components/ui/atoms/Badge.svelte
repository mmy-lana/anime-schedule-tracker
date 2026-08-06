<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils/cn';

	type BadgeVariant = 'pink' | 'cyan' | 'violet' | 'yellow' | 'live' | 'outline' | 'glass';
	type BadgeSize = 'sm' | 'md' | 'lg';

	interface Props {
		variant?: BadgeVariant;
		size?: BadgeSize;
		pulse?: boolean;
		class?: string;
		children?: Snippet;
		[key: string]: unknown;
	}

	let {
		variant = 'pink',
		size = 'md',
		pulse = false,
		class: className = '',
		children,
		...restProps
	}: Props = $props();

	const variantStyles: Record<BadgeVariant, string> = {
		pink: 'bg-pink-500/15 text-pink-400 border-pink-500/40',
		cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40',
		violet: 'bg-purple-500/15 text-purple-300 border-purple-400/40',
		yellow: 'bg-yellow-400/15 text-yellow-300 border-yellow-400/40',
		live: 'bg-rose-600/20 text-rose-400 border-rose-500/60',
		outline: 'bg-zinc-900/80 text-zinc-300 border-zinc-700/80',
		glass: 'bg-zinc-900/80 text-white border-white/20'
	};

	const sizeStyles: Record<BadgeSize, string> = {
		sm: 'px-2 py-0.5 text-[10px] gap-1 tracking-wider',
		md: 'px-2.5 py-1 text-xs gap-1.5 tracking-wider',
		lg: 'px-3 py-1.5 text-sm gap-2 tracking-widest'
	};
</script>

<span
	class={cn(
		'inline-flex items-center justify-center rounded-md border font-black uppercase font-mono transition-all duration-200 select-none',
		variantStyles[variant],
		sizeStyles[size],
		className
	)}
	{...restProps}
>
	{#if pulse}
		<span class="relative flex h-2 w-2">
			<span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75"></span>
			<span class="relative inline-flex rounded-full h-2 w-2 bg-current"></span>
		</span>
	{/if}
	{#if children}
		{@render children()}
	{/if}
</span>