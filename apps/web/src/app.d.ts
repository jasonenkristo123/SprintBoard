// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import 'unplugin-icons/types/svelte';

export interface AuthUser {
	id: string;
	name: string;
	email: string;
	emailVerified: boolean;
	image?: string | null;
	bio?: string | null;
	profession?: string | null;
	timezone?: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface AuthSession {
	id: string;
	userId: string;
	expiresAt: string;
	token: string;
}

declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			user: AuthUser | null;
			session: AuthSession | null;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
