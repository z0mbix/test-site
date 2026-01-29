<script lang="ts">
	import { superForm } from 'sveltekit-superforms';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Textarea from '$lib/components/ui/Textarea.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';
	import type { Game } from '$lib/server/db/schema';

	interface Props {
		data: {
			form: import('sveltekit-superforms').SuperValidated<
				import('$lib/schemas/event.schema').CreateEventInput
			>;
			games: Game[];
		};
	}

	let { data }: Props = $props();

	const { form, errors, enhance, delayed, message } = superForm(data.form);

	let selectedGameIds: string[] = $state([]);

	function toggleGame(gameId: string) {
		if (selectedGameIds.includes(gameId)) {
			selectedGameIds = selectedGameIds.filter((id) => id !== gameId);
		} else {
			selectedGameIds = [...selectedGameIds, gameId];
		}
	}
</script>

<svelte:head>
	<title>Create Event - Board Game Events</title>
</svelte:head>

<div class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
	<div class="mb-8">
		<h1 class="text-3xl font-bold text-gray-900">Create Event</h1>
		<p class="mt-2 text-gray-600">Set up a new board game event for the community</p>
	</div>

	{#if $message}
		<Alert variant="error" class="mb-6">{$message}</Alert>
	{/if}

	<Card class="p-6">
		<form method="POST" use:enhance class="space-y-6">
			<div class="space-y-6">
				<h2 class="text-lg font-semibold text-gray-900">Basic Information</h2>

				<Input
					label="Event Name"
					name="name"
					type="text"
					placeholder="Friday Night Board Games"
					bind:value={$form.name}
					error={$errors.name?.[0]}
					required
				/>

				<Textarea
					label="Description"
					name="description"
					rows={4}
					placeholder="Tell people what to expect at your event..."
					bind:value={$form.description}
					error={$errors.description?.[0]}
				/>

				<Input
					label="Host Name(s)"
					name="hostNames"
					type="text"
					placeholder="John Doe, Jane Smith"
					bind:value={$form.hostNames}
					error={$errors.hostNames?.[0]}
					required
				/>
			</div>

			<hr class="border-gray-200" />

			<div class="space-y-6">
				<h2 class="text-lg font-semibold text-gray-900">Venue</h2>

				<Input
					label="Venue Name"
					name="venueName"
					type="text"
					placeholder="Community Center"
					bind:value={$form.venueName}
					error={$errors.venueName?.[0]}
					required
				/>

				<Textarea
					label="Venue Address"
					name="venueAddress"
					rows={2}
					placeholder="123 Main St, City, State 12345"
					bind:value={$form.venueAddress}
					error={$errors.venueAddress?.[0]}
				/>
			</div>

			<hr class="border-gray-200" />

			<div class="space-y-6">
				<h2 class="text-lg font-semibold text-gray-900">Date & Time</h2>

				<div class="grid gap-4 sm:grid-cols-2">
					<Input
						label="Start Date & Time"
						name="startsAt"
						type="datetime-local"
						bind:value={$form.startsAt}
						error={$errors.startsAt?.[0]}
						required
					/>

					<Input
						label="End Date & Time (Optional)"
						name="endsAt"
						type="datetime-local"
						bind:value={$form.endsAt}
						error={$errors.endsAt?.[0]}
					/>
				</div>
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
						label="Max Attendees (Optional)"
						name="maxAttendees"
						type="number"
						min="1"
						placeholder="Unlimited"
						bind:value={$form.maxAttendees}
						error={$errors.maxAttendees?.[0]}
					/>

					<Input
						label="Entry Cost (Optional)"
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
					<p class="text-sm text-gray-500">
						No games in the library yet. You can add games later.
					</p>
				{/if}
			</div>

			<hr class="border-gray-200" />

			<div class="space-y-6">
				<h2 class="text-lg font-semibold text-gray-900">Additional Information</h2>

				<Textarea
					label="Special Instructions (Optional)"
					name="specialInstructions"
					rows={3}
					placeholder="Bring snacks, drinks, or anything else attendees should know..."
					bind:value={$form.specialInstructions}
					error={$errors.specialInstructions?.[0]}
				/>
			</div>

			<div class="flex gap-4 pt-4">
				<Button type="submit" name="status" value="draft" variant="secondary" loading={$delayed}>
					Save as Draft
				</Button>
				<Button type="submit" name="status" value="published" loading={$delayed}>
					Publish Event
				</Button>
			</div>
		</form>
	</Card>
</div>
