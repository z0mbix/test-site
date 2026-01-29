import { nanoid } from 'nanoid';

export function generateId(length: number = 21): string {
	return nanoid(length);
}
