<script lang="ts">
	import { superForm } from 'sveltekit-superforms';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';
	import type { Game, Event } from '$lib/server/db/schema';

	interface Props {
		data: {
			form: import('sveltekit-superforms').SuperValidated<
				import('$lib/schemas/event.schema').UpdateEventInput
			>;
			event: Event;
			games: Game[];
			eventGameIds: string[];
		};
	}

	let { data }: Props = $props();

	const { form, errors, enhance, delayed, message } = superForm(data.form);

	let selectedGameIds: string[] = $state(data.eventGameIds);

	function toggleGame(gameId: string) {
		if (selectedGameIds.includes(gameId)) {
			selectedGameIds = selectedGameIds.filter((id) => id !== gameId);
		} else {
			selectedGameIds = [...selectedGameIds, gameId];
		}
	}
</script>

<svelte:head>
	<title>Edit Event - Board Game Events</title>
</svelte:head>

<div class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
	<div class="mb-8">
		<h1 class="text-3xl font-bold text-gray-900">Edit Event</h1>
		<p class="mt-2 text-gray-600">Update your event details</p>
	</div>

	{#if $message}
		<Alert variant="error" class="mb-6">{$message}</Alert>
	{/if}

	<Card class="p-6">
		<form method="POST" action="?/update" use:enhance class="space-y-6">
			<div class="space-y-6">
				<h2 class="text-lg font-semibold text-gray-900">Basic Information</h2>

				<Input
					label="Event Name"
					name="name"
					type="text"
					bind:value={$form.name}
					error={$errors.name?.[0]}
					required
				/>

				<Textarea
					label="Description"
					name="description"
					rows={4}
					bind:value={$form.description}
					error={$errors.description?.[0]}
				/>

				<Input
					label="Host Name(s)"
					name="hostNames"
					type="text"
					bind:value={$form.hostNames}
					error={$errors.hostNames?.[0]}
					required
				/>

				<div>
					<label class="block text-sm font-medium text-gray-700">Status</label>
					<select
						name="status"
						bind:value={$form.status}
						class="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm"
					>
						<option value="draft">Draft</option>
						<option value="published">Published</option>
						<option value="cancelled">Cancelled</option>
						<option value="completed">Completed</option>
					</select>
				</div>
			</div>

			<hr class="border-gray-200" />

			<div class="space-y-6">
				<h2 class="text-lg font-semibold text-gray-900">Venue</h2>

				<Input
					label="Venue Name"
					name="venueName"
					type="text"
					bind:value={$form.venueName}
					error={$errors.venueName?.[0]}
					required
				/>

				<Textarea
					label="Venue Address"
					name="venueAddress"
					rows={2}
					bind:value={$form.venueAddress}
					error={$errors.venueAddress?.[0]}
				/>
			</div>

			<hr class="border-gray-200" />

			<div class="space-y-6">
				<h2 class="text-lg font-semibold text-gray-900">Capacity & Cost</h2>

				<div class="grid gap-4 sm:grid-cols-3">
					<Input
						label="Min Attendees"
						name="minAttendees"
						type="number"
						min="1"
						bind:value={$form.minAttendees}
						error={$errors.minAttendees?.[0]}
					/>

					<Input
						label="Max Attendees"
						name="maxAttendees"
						type="number"
						min="1"
						placeholder="Unlimited"
						bind:value={$form.maxAttendees}
						error={$errors.maxAttendees?.[0]}
					/>

					<Input
						label="Entry Cost"
						name="entryCost"
						type="number"
						min="0"
						step="0.01"
						placeholder="Free"
						bind:value={$form.entryCost}
						error={$errors.entryCost?.[0]}
					/>
				</div>
			</div>

			<hr class="border-gray-200" />

			<div class="space-y-6">
				<h2 class="text-lg font-semibold text-gray-900">Games</h2>

				{#if data.games.length > 0}
					<div class="grid gap-2 sm:grid-cols-2">
						{#each data.games as game}
							<label
								class="flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors
								{selectedGameIds.includes(game.id)
									? 'border-primary-500 bg-primary-50'
									: 'border-gray-200 hover:bg-gray-50'}"
							>
								<input
									type="checkbox"
									name="gameIds"
									value={game.id}
									checked={selectedGameIds.includes(game.id)}
									onchange={() => toggleGame(game.id)}
									class="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
								/>
								<div>
									<span class="font-medium text-gray-900">{game.name}</span>
									<span class="text-sm text-gray-500">
										({game.minPlayers}-{game.maxPlayers} players)
									</span>
								</div>
							</label>
						{/each}
					</div>
				{:else}
					<p class="text-sm text-gray-500">No games in the library yet.</p>
				{/if}
			</div>

			<hr class="border-gray-200" />

			<div class="space-y-6">
				<h2 class="text-lg font-semibold text-gray-900">Additional Information</h2>

				<Textarea
					label="Special Instructions"
					name="specialInstructions"
					rows={3}
					bind:value={$form.specialInstructions}
					error={$errors.specialInstructions?.[0]}
				/>
			</div>

			<div class="flex justify-end gap-4 pt-4">
				<a href="/events/{data.event.id}">
					<Button type="button" variant="secondary">Cancel</Button>
				</a>
				<Button type="submit" loading={$delayed}>Save Changes</Button>
			</div>
		</form>

		<div class="mt-8 border-t border-gray-200 pt-6">
			<h3 class="text-lg font-semibold text-red-600">Danger Zone</h3>
			<p class="mt-1 text-sm text-gray-600">Once deleted, this event cannot be recovered.</p>
			<form method="POST" action="?/delete" class="mt-4">
				<Button type="submit" variant="danger">Delete Event</Button>
			</form>
		</div>
	</Card>
</div>
