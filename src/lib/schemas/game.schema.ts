import { z } from 'zod';

// Base object schema
const gameBaseSchema = z.object({
	name: z
		.string()
		.min(1, 'Game name is required')
		.max(200, 'Game name must be at most 200 characters'),
	description: z.string().max(2000, 'Description must be at most 2000 characters').optional(),
	minPlayers: z.coerce.number().min(1, 'Minimum players must be at least 1').default(1),
	maxPlayers: z.coerce.number().min(1, 'Maximum players must be at least 1').default(4),
	estimatedDuration: z.coerce.number().min(1, 'Duration must be at least 1 minute').optional(),
	imageUrl: z.string().url('Must be a valid URL').optional()
});

export const createGameSchema = gameBaseSchema.refine(
	(data) => {
		return data.maxPlayers >= data.minPlayers;
	},
	{
		message: 'Maximum players must be greater than or equal to minimum players',
		path: ['maxPlayers']
	}
);

// For updates, create a separate schema that allows all fields to be optional
export const updateGameSchema = z
	.object({
		name: z.string().max(200, 'Game name must be at most 200 characters').optional(),
		description: z.string().max(2000, 'Description must be at most 2000 characters').optional(),
		minPlayers: z.coerce.number().min(1, 'Minimum players must be at least 1').optional(),
		maxPlayers: z.coerce.number().min(1, 'Maximum players must be at least 1').optional(),
		estimatedDuration: z.coerce.number().min(1, 'Duration must be at least 1 minute').optional(),
		imageUrl: z.string().url('Must be a valid URL').optional()
	})
	.refine(
		(data) => {
			if (data.maxPlayers !== undefined && data.minPlayers !== undefined) {
				return data.maxPlayers >= data.minPlayers;
			}
			return true;
		},
		{
			message: 'Maximum players must be greater than or equal to minimum players',
			path: ['maxPlayers']
		}
	);

export type CreateGameInput = z.infer<typeof createGameSchema>;
export type UpdateGameInput = z.infer<typeof updateGameSchema>;
