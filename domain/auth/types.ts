/**
 * Auth Domain Types
 */

export interface User {
    id: string;
    email: string;
    name: string | null;
    freeTripsUsed: number;
    createdAt: Date;
}

export interface Session {
    userId: string;
    email: string;
    name: string | null;
    expiresAt: number;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface SignupInput {
    email: string;
    password: string;
    name?: string;
    referralCode?: string;
}

export interface AuthResult {
    success: boolean;
    user?: User;
    token?: string;
    error?: string;
}
