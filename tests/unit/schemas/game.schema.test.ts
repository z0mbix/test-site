import { describe, it, expect } from 'vitest';
import { createGameSchema } from '$lib/schemas/game.schema';

describe('createGameSchema', () => {
	it('should validate a valid game', () => {
		const validGame = {
			name: 'Catan',
			minPlayers: 3,
			maxPlayers: 4
		};

		const result = createGameSchema.safeParse(validGame);
		expect(result.success).toBe(true);
	});

	it('should validate game with all fields', () => {
		const validGame = {
			name: 'Catan',
			description: 'A trading and building game',
			minPlayers: 3,
			maxPlayers: 4,
			estimatedDuration: 90,
			imageUrl: 'https://example.com/catan.jpg'
		};

		const result = createGameSchema.safeParse(validGame);
		expect(result.success).toBe(true);
	});

	it('should use default values for min/max players', () => {
		const minimalGame = {
			name: 'Simple Game'
		};

		const result = createGameSchema.safeParse(minimalGame);
		expect(result.success).toBe(true);
		if (result.success) {
			expect(result.data.minPlayers).toBe(1);
			expect(result.data.maxPlayers).toBe(4);
		}
	});

	it('should reject empty game name', () => {
		const invalidGame = {
			name: '',
			minPlayers: 2,
			maxPlayers: 4
		};

		const result = createGameSchema.safeParse(invalidGame);
		expect(result.success).toBe(false);
	});

	it('should reject maxPlayers less than minPlayers', () => {
		const invalidGame = {
			name: 'Invalid Game',
			minPlayers: 5,
			maxPlayers: 2
		};

		const result = createGameSchema.safeParse(invalidGame);
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0].path).toContain('maxPlayers');
		}
	});

	it('should reject minPlayers less than 1', () => {
		const invalidGame = {
			name: 'Invalid Game',
			minPlayers: 0,
			maxPlayers: 4
		};

		const result = createGameSchema.safeParse(invalidGame);
		expect(result.success).toBe(false);
	});

	it('should reject invalid image URL', () => {
		const invalidGame = {
			name: 'Invalid Game',
			minPlayers: 2,
			maxPlayers: 4,
			imageUrl: 'not-a-url'
		};

		const result = createGameSchema.safeParse(invalidGame);
		expect(result.success).toBe(false);
	});

	it('should accept game name at max length', () => {
		const validGame = {
			name: 'A'.repeat(200),
			minPlayers: 2,
			maxPlayers: 4
		};

		const result = createGameSchema.safeParse(validGame);
		expect(result.success).toBe(true);
	});

	it('should reject game name over max length', () => {
		const invalidGame = {
			name: 'A'.repeat(201),
			minPlayers: 2,
			maxPlayers: 4
		};

		const result = createGameSchema.safeParse(invalidGame);
		expect(result.success).toBe(false);
	});
});
