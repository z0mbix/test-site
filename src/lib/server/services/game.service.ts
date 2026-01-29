import { eq, like, desc } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { games, type Game, type NewGame } from '$lib/server/db/schema';
import { generateId } from '$lib/utils/id';
import type { CreateGameInput, UpdateGameInput } from '$lib/schemas/game.schema';

export interface GameQueryOptions {
	search?: string;
	limit?: number;
	offset?: number;
}

export const gameService = {
	async findAll(options: GameQueryOptions = {}): Promise<Game[]> {
		const { search, limit = 50, offset = 0 } = options;

		let query = db.select().from(games);

		if (search) {
			query = query.where(like(games.name, `%${search}%`)) as typeof query;
		}

		return query.orderBy(desc(games.createdAt)).limit(limit).offset(offset);
	},

	async findById(id: string): Promise<Game | undefined> {
		const result = await db.select().from(games).where(eq(games.id, id)).limit(1);
		return result[0];
	},

	async findByIds(ids: string[]): Promise<Game[]> {
		if (ids.length === 0) return [];
		const results = await Promise.all(ids.map((id) => this.findById(id)));
		return results.filter((game): game is Game => game !== undefined);
	},

	async create(data: CreateGameInput): Promise<Game> {
		const now = new Date();

		const newGame: NewGame = {
			id: generateId(),
			name: data.name,
			description: data.description,
			minPlayers: data.minPlayers,
			maxPlayers: data.maxPlayers,
			estimatedDuration: data.estimatedDuration,
			imageUrl: data.imageUrl,
			createdAt: now
		};

		await db.insert(games).values(newGame);
		return newGame as Game;
	},

	async update(id: string, data: UpdateGameInput): Promise<Game | undefined> {
		await db.update(games).set(data).where(eq(games.id, id));
		return this.findById(id);
	},

	async delete(id: string): Promise<void> {
		await db.delete(games).where(eq(games.id, id));
	}
};
