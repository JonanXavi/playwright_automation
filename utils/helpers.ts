import type { APIRequestContext } from '@playwright/test';
import { ENV } from './env';

const CREDENTIALS = {
    username: ENV.USER,
    password: ENV.PASSWORD,
};

export async function getAuthToken(request: APIRequestContext): Promise<string> {
    const response = await request.post('/auth', { data: CREDENTIALS }).catch(() => {
        throw new Error('API authentication failed: could not complete POST /auth');
    });
    if (!response.ok()) {
        throw new Error(`API authentication failed: POST /auth returned HTTP ${response.status()}`);
    }

    const body: { token?: unknown; reason?: unknown } | null = await response.json().catch(() => {
        throw new Error('API authentication failed: POST /auth did not return valid JSON');
    });
    if (body?.reason === 'Bad credentials') {
        throw new Error('API authentication failed: the service rejected the credentials');
    }

    const token = body?.token;
    if (typeof token !== 'string' || !token.trim()) {
        throw new Error('API authentication failed: POST /auth did not return a usable token');
    }
    return token;
}
