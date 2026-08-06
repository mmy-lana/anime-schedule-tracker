<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils/cn';

	type ButtonVariant = 'primary' | 'cyan' | 'neon' | 'secondary' | 'ghost' | 'danger' | 'glass';
	type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

	interface Props {
		variant?: ButtonVariant;
		size?: ButtonSize;
		isLoading?: boolean;
		disabled?: boolean;
		type?: 'button' | 'submit' | 'reset';
		class?: string;
		children?: Snippet;
		[key: string]: unknown;
	}

	let {
		variant = 'primary',
		size = 'md',
		isLoading = false,
		disabled = false,
		type = 'button',
		class: className = '',
		children,
		...restProps
	}: Props = $props();

	const variantStyles: Record<ButtonVariant, string> = {
		primary:
			'bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white font-bold hover:brightness-125 hover:shadow-[0_0_20px_rgba(236,72,153,0.5)] active:scale-95 border border-pink-400/30',
		cyan:
			'bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold hover:brightness-125 hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] active:scale-95 border border-cyan-400/30',
		neon:
			'bg-yellow-400 text-black font-black hover:bg-yellow-300 hover:shadow-[0_0_22px_rgba(250,204,21,0.6)] active:scale-95 border border-yellow-200',
		secondary:
			'bg-zinc-800/90 text-zinc-100 hover:bg-zinc-700 hover:text-white border border-zinc-700/80 active:scale-95',
		ghost:
			'bg-transparent text-zinc-300 hover:text-pink-400 hover:bg-pink-500/10 active:scale-95',
		danger:
			'bg-rose-600/20 text-rose-300 border border-rose-500/50 hover:bg-rose-600 hover:text-white hover:shadow-[0_0_20px_rgba(225,29,72,0.5)] active:scale-95',
		glass:
			'bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] active:scale-95'
	};

	const sizeStyles: Record<ButtonSize, string> = {
		sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-md',
		md: 'px-4 py-2 text-sm gap-2 rounded-lg',
		lg: 'px-6 py-3 text-base gap-2.5 rounded-xl uppercase tracking-wider',
		icon: 'p-2 w-10 h-10 rounded-lg justify-center items-center'
	};
</script>

<button
	{type}
	disabled={disabled || isLoading}
	class={cn(
		'inline-flex items-center justify-center font-sans tracking-wide transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
		variantStyles[variant],
		sizeStyles[size],
		className
	)}
	{...restProps}
>
	{#if isLoading}
		<svg
			class="animate-spin h-4 w-4 text-current"
			xmlns="http://www.w3.org/2000/svg"
			fill="none"
			viewBox="0 0 24 24"
		>
			<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
			<path
				class="opacity-75"
				fill="currentColor"
				d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
			></path>
		</svg>
	{/if}
	{#if children}
		{@render children()}
	{/if}
</button>