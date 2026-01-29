import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { users, type User, type NewUser } from '$lib/server/db/schema';
import { hashPassword } from '$lib/server/auth/password';
import { generateId } from '$lib/utils/id';

export interface CreateUserInput {
	email: string;
	password: string;
	displayName: string;
}

export const userService = {
	async findById(id: string): Promise<User | undefined> {
		const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
		return result[0];
	},

	async findByEmail(email: string): Promise<User | undefined> {
		const result = await db
			.select()
			.from(users)
			.where(eq(users.email, email.toLowerCase()))
			.limit(1);
		return result[0];
	},

	async create(data: CreateUserInput): Promise<User> {
		const now = new Date();
		const passwordHash = await hashPassword(data.password);

		const newUser: NewUser = {
			id: generateId(),
			email: data.email.toLowerCase(),
			passwordHash,
			displayName: data.displayName,
			createdAt: now,
			updatedAt: now
		};

		await db.insert(users).values(newUser);
		return newUser as User;
	},

	async update(
		id: string,
		data: Partial<Pick<User, 'email' | 'displayName'>>
	): Promise<User | undefined> {
		const now = new Date();
		await db
			.update(users)
			.set({ ...data, updatedAt: now })
			.where(eq(users.id, id));
		return this.findById(id);
	},

	async updatePassword(id: string, newPassword: string): Promise<void> {
		const passwordHash = await hashPassword(newPassword);
		await db
			.update(users)
			.set({ passwordHash, updatedAt: new Date() })
			.where(eq(users.id, id));
	}
};
