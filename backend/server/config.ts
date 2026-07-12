export type AppConfig = {
  nodeEnv: string;
  port: number;
  bindAddress: string;
  apiBasePath: string;
  corsEnabled: boolean;
  websocketPath: string;
  websocketSecureBehindProxy: boolean;
  smtp: {
    host?: string;
    port?: number;
    user?: string;
    pass?: string;
    from?: string;
  };
  gemini: {
    apiKeyRequired: boolean;
  };
};

function toBool(v: string | undefined, def: boolean): boolean {
  if (v === undefined) return def;
  const s = String(v).trim().toLowerCase();
  if (s === 'true' || s === '1' || s === 'yes') return true;
  if (s === 'false' || s === '0' || s === 'no') return false;
  return def;
}

function toInt(v: string | undefined, def: number): number {
  if (!v) return def;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : def;
}

export function loadConfig(): AppConfig {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const port = toInt(process.env.PORT, 3000);
  const bindAddress = process.env.BIND_ADDRESS || '0.0.0.0';
  const apiBasePath = process.env.API_BASE_PATH || '/api';

  const corsEnabled = toBool(process.env.CORS_ENABLED, false);
  const websocketPath = process.env.WEBSOCKET_PATH || '/api/ws';
  const websocketSecureBehindProxy = toBool(
    process.env.WEBSOCKET_SECURE_BEHIND_PROXY,
    true
  );

  return {
    nodeEnv,
    port,
    bindAddress,
    apiBasePath,
    corsEnabled,
    websocketPath,
    websocketSecureBehindProxy,
    smtp: {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT ? toInt(process.env.SMTP_PORT, 587) : undefined,
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
      from: process.env.SMTP_FROM
    },
    gemini: {
      apiKeyRequired: true
    }
  };
}

