import { describe, it, expect } from 'vitest';
import { registerSchema, loginSchema } from '$lib/schemas/auth.schema';

describe('registerSchema', () => {
	it('should validate a valid registration', () => {
		const validData = {
			email: 'test@example.com',
			displayName: 'John Doe',
			password: 'Password123',
			confirmPassword: 'Password123'
		};

		const result = registerSchema.safeParse(validData);
		expect(result.success).toBe(true);
	});

	it('should reject invalid email', () => {
		const invalidData = {
			email: 'not-an-email',
			displayName: 'John Doe',
			password: 'Password123',
			confirmPassword: 'Password123'
		};

		const result = registerSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0].path).toContain('email');
		}
	});

	it('should reject short display name', () => {
		const invalidData = {
			email: 'test@example.com',
			displayName: 'J',
			password: 'Password123',
			confirmPassword: 'Password123'
		};

		const result = registerSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0].path).toContain('displayName');
		}
	});

	it('should reject password without uppercase', () => {
		const invalidData = {
			email: 'test@example.com',
			displayName: 'John Doe',
			password: 'password123',
			confirmPassword: 'password123'
		};

		const result = registerSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
	});

	it('should reject password without lowercase', () => {
		const invalidData = {
			email: 'test@example.com',
			displayName: 'John Doe',
			password: 'PASSWORD123',
			confirmPassword: 'PASSWORD123'
		};

		const result = registerSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
	});

	it('should reject password without number', () => {
		const invalidData = {
			email: 'test@example.com',
			displayName: 'John Doe',
			password: 'PasswordABC',
			confirmPassword: 'PasswordABC'
		};

		const result = registerSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
	});

	it('should reject password under 8 characters', () => {
		const invalidData = {
			email: 'test@example.com',
			displayName: 'John Doe',
			password: 'Pass1',
			confirmPassword: 'Pass1'
		};

		const result = registerSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
	});

	it('should reject mismatched passwords', () => {
		const invalidData = {
			email: 'test@example.com',
			displayName: 'John Doe',
			password: 'Password123',
			confirmPassword: 'Password456'
		};

		const result = registerSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0].path).toContain('confirmPassword');
		}
	});
});

describe('loginSchema', () => {
	it('should validate a valid login', () => {
		const validData = {
			email: 'test@example.com',
			password: 'anypassword'
		};

		const result = loginSchema.safeParse(validData);
		expect(result.success).toBe(true);
	});

	it('should reject invalid email', () => {
		const invalidData = {
			email: 'not-an-email',
			password: 'anypassword'
		};

		const result = loginSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
	});

	it('should reject empty password', () => {
		const invalidData = {
			email: 'test@example.com',
			password: ''
		};

		const result = loginSchema.safeParse(invalidData);
		expect(result.success).toBe(false);
	});
});
