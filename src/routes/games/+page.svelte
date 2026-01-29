<script lang="ts">
	import { superForm } from 'sveltekit-superforms';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import type { Game } from '$lib/server/db/schema';

	interface Props {
		data: {
			games: Game[];
			form: import('sveltekit-superforms').SuperValidated<
				import('$lib/schemas/game.schema').CreateGameInput
			>;
			user: { displayName: string; email: string } | null;
		};
	}

	let { data }: Props = $props();

	const { form, errors, enhance, delayed, reset } = superForm(data.form, {
		onResult: ({ result }) => {
			if (result.type === 'success') {
				showForm = false;
				reset();
			}
		}
	});

	let showForm = $state(false);
</script>

<svelte:head>
	<title>Games - Board Game Events</title>
</svelte:head>

<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
	<div class="mb-8 flex items-center justify-between">
		<div>
			<h1 class="text-3xl font-bold text-gray-900">Game Library</h1>
			<p class="mt-2 text-gray-600">Browse our collection of board games</p>
		</div>
		{#if data.user && !showForm}
			<Button onclick={() => (showForm = true)}>Add Game</Button>
		{/if}
	</div>

	{#if showForm && data.user}
		<Card class="mb-8 p-6">
			<h2 class="mb-4 text-lg font-semibold text-gray-900">Add New Game</h2>
			<form method="POST" use:enhance class="space-y-4">
				<div class="grid gap-4 sm:grid-cols-2">
					<Input
						label="Game Name"
						name="name"
						type="text"
						placeholder="Catan"
						bind:value={$form.name}
						error={$errors.name?.[0]}
						required
					/>

					<div class="grid grid-cols-2 gap-4">
						<Input
							label="Min Players"
							name="minPlayers"
							type="number"
							min="1"
							bind:value={$form.minPlayers}
							error={$errors.minPlayers?.[0]}
						/>

						<Input
							label="Max Players"
							name="maxPlayers"
							type="number"
							min="1"
							bind:value={$form.maxPlayers}
							error={$errors.maxPlayers?.[0]}
						/>
					</div>
				</div>

				<div class="grid gap-4 sm:grid-cols-2">
					<Input
						label="Duration (minutes)"
						name="estimatedDuration"
						type="number"
						min="1"
						placeholder="60"
						bind:value={$form.estimatedDuration}
						error={$errors.estimatedDuration?.[0]}
					/>

					<Input
						label="Image URL (Optional)"
						name="imageUrl"
						type="url"
						placeholder="https://..."
						bind:value={$form.imageUrl}
						error={$errors.imageUrl?.[0]}
					/>
				</div>

				<Textarea
					label="Description (Optional)"
					name="description"
					rows={3}
					placeholder="A brief description of the game..."
					bind:value={$form.description}
					error={$errors.description?.[0]}
				/>

				<div class="flex gap-4">
					<Button type="submit" loading={$delayed}>Add Game</Button>
					<Button type="button" variant="secondary" onclick={() => (showForm = false)}>
						Cancel
					</Button>
				</div>
			</form>
		</Card>
	{/if}

	{#if data.games.length === 0}
		<Card class="p-12 text-center">
			<p class="text-gray-600">No games in the library yet.</p>
			{#if data.user}
				<Button class="mt-4" onclick={() => (showForm = true)}>Add the First Game</Button>
			{/if}
		</Card>
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
			{#each data.games as game}
				<Card class="p-4">
					<h3 class="font-semibold text-gray-900">{game.name}</h3>
					<div class="mt-2 flex flex-wrap gap-2">
						<Badge>{game.minPlayers}-{game.maxPlayers} players</Badge>
						{#if game.estimatedDuration}
							<Badge variant="info">{game.estimatedDuration} min</Badge>
						{/if}
					</div>
					{#if game.description}
						<p class="mt-2 line-clamp-2 text-sm text-gray-600">{game.description}</p>
					{/if}
				</Card>
			{/each}
		</div>
	{/if}
</div>
