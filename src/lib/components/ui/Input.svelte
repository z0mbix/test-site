<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends HTMLInputAttributes {
		label?: string;
		error?: string;
	}

	let { label, error, id, class: className = '', ...restProps }: Props = $props();

	const inputId = id ?? crypto.randomUUID();
</script>

<div class="space-y-1">
	{#if label}
		<label for={inputId} class="block text-sm font-medium text-gray-700">
			{label}
		</label>
	{/if}
	<input
		id={inputId}
		class="block w-full rounded-lg border px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-0 sm:text-sm
			{error
			? 'border-red-300 text-red-900 placeholder-red-300 focus:border-red-500 focus:ring-red-500'
			: 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'} {className}"
		{...restProps}
	/>
	{#if error}
		<p class="text-sm text-red-600">{error}</p>
	{/if}
</div>
