<script lang="ts">
	import { superForm } from 'sveltekit-superforms';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	interface Props {
		data: {
			form: import('sveltekit-superforms').SuperValidated<
				import('$lib/schemas/auth.schema').RegisterInput
			>;
		};
	}

	let { data }: Props = $props();

	const { form, errors, enhance, delayed, message } = superForm(data.form);
</script>

<svelte:head>
	<title>Register - Board Game Events</title>
</svelte:head>

<div class="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
	<Card class="w-full max-w-md p-8">
		<div class="mb-8 text-center">
			<h1 class="text-2xl font-bold text-gray-900">Create an account</h1>
			<p class="mt-2 text-sm text-gray-600">Join the board game community</p>
		</div>

		{#if $message}
			<Alert variant="error" class="mb-6">{$message}</Alert>
		{/if}

		<form method="POST" use:enhance class="space-y-6">
			<Input
				label="Display Name"
				name="displayName"
				type="text"
				autocomplete="name"
				bind:value={$form.displayName}
				error={$errors.displayName?.[0]}
				required
			/>

			<Input
				label="Email"
				name="email"
				type="email"
				autocomplete="email"
				bind:value={$form.email}
				error={$errors.email?.[0]}
				required
			/>

			<Input
				label="Password"
				name="password"
				type="password"
				autocomplete="new-password"
				bind:value={$form.password}
				error={$errors.password?.[0]}
				required
			/>

			<Input
				label="Confirm Password"
				name="confirmPassword"
				type="password"
				autocomplete="new-password"
				bind:value={$form.confirmPassword}
				error={$errors.confirmPassword?.[0]}
				required
			/>

			<Button type="submit" class="w-full" loading={$delayed}>Create Account</Button>
		</form>

		<p class="mt-6 text-center text-sm text-gray-600">
			Already have an account?
			<a href="/auth/login" class="font-medium text-primary-600 hover:text-primary-500">Sign in</a>
		</p>
	</Card>
</div>
