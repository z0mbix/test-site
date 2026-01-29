<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	interface Props extends HTMLTextareaAttributes {
		label?: string;
		error?: string;
	}

	let { label, error, id, class: className = '', ...restProps }: Props = $props();

	const textareaId = id ?? crypto.randomUUID();
</script>

<div class="space-y-1">
	{#if label}
		<label for={textareaId} class="block text-sm font-medium text-gray-700">
			{label}
		</label>
	{/if}
	<textarea
		id={textareaId}
		class="block w-full rounded-lg border px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-0 sm:text-sm
			{error
			? 'border-red-300 text-red-900 placeholder-red-300 focus:border-red-500 focus:ring-red-500'
			: 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'} {className}"
		{...restProps}
	></textarea>
	{#if error}
		<p class="text-sm text-red-600">{error}</p>
	{/if}
</div>
