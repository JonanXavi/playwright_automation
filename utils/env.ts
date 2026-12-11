import { config } from 'dotenv';

const profile = process.env.ENVIRONMENT || 'dev';
const [userKey, passwordKey] = profile === 'api' ? ['API_USER', 'API_PASSWORD'] : ['UI_USER', 'UI_PASSWORD'];

config({
    path: `.env.${profile}`,
});

function requireVariable(name: string): string {
    const value = process.env[name];
    if (!value?.trim()) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value;
}

function requireBaseUrl(): string {
    const value = requireVariable('URL');
    if (!/^https?:\/\//i.test(value) || !URL.canParse(value)) {
        throw new Error('Invalid environment variable URL: expected an absolute HTTP or HTTPS URL');
    }
    return value;
}

export class ENV {
    public static readonly BASE_URL = requireBaseUrl();
    public static readonly USER = requireVariable(userKey);
    public static readonly PASSWORD = requireVariable(passwordKey);
}
