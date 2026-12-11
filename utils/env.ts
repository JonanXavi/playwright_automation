import { config } from 'dotenv';

const profile = process.env.ENVIRONMENT || 'dev';
const [userKey, passwordKey] = profile === 'api' ? ['API_USER', 'API_PASSWORD'] : ['UI_USER', 'UI_PASSWORD'];

config({
    path: `.env.${profile}`,
    override: true,
});

export class ENV {
    public static readonly BASE_URL = process.env.URL ?? '';
    public static readonly USER = process.env[userKey] ?? '';
    public static readonly PASSWORD = process.env[passwordKey] ?? '';
}
