type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];

function getMinLevel(): LogLevel {
  const env = (process.env.LOG_LEVEL || 'info').toLowerCase();
  return (levels.includes(env as LogLevel) ? (env as LogLevel) : 'info');
}

function shouldLog(level: LogLevel): boolean {
  const min = getMinLevel();
  return levels.indexOf(level) >= levels.indexOf(min);
}

function fmtArgs(args: any[]): any[] {
  return args.map(a => (typeof a === 'object' ? safeJson(a) : a));
}

function safeJson(v: any): string {
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

export function log(level: LogLevel, message: string, meta?: Record<string, any>) {
  if (!shouldLog(level)) return;
  const base = {
    ts: new Date().toISOString(),
    level,
    pid: process.pid,
    message,
    ...(meta ? meta : {})
  };
  // eslint-disable-next-line no-console
  console.log(base);
}

export function withRequestContext(req: any) {
  const requestId = req?.requestId;
  return {
    info: (msg: string, meta?: Record<string, any>) => log('info', msg, { requestId, ...(meta || {}) }),
    warn: (msg: string, meta?: Record<string, any>) => log('warn', msg, { requestId, ...(meta || {}) }),
    error: (msg: string, meta?: Record<string, any>) => log('error', msg, { requestId, ...(meta || {}) }),
    debug: (msg: string, meta?: Record<string, any>) => log('debug', msg, { requestId, ...(meta || {}) })
  };
}

