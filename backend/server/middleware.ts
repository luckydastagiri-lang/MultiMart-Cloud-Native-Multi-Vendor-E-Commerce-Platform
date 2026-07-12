import type express from 'express';
import { log, withRequestContext } from './logger';

export function requestIdMiddleware(req: express.Request, _res: express.Response, next: express.NextFunction) {
  const incoming = req.headers['x-request-id'];
  const requestId = typeof incoming === 'string' && incoming.trim() ? incoming.trim() : `req_${Math.random().toString(36).slice(2)}`;
  (req as any).requestId = requestId;
  next();
}

export function attachBasicSecurityHeaders(_req: express.Request, res: express.Response, next: express.NextFunction) {
  // Basic hardening for production. Keep simple (no CSP here).
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
}

export function notFoundHandler(req: express.Request, res: express.Response) {
  const ctx = withRequestContext(req);
  ctx.warn('Route not found', { method: req.method, path: req.path });
  res.status(404).json({ error: 'Not Found' });
}

export function errorHandler(err: any, req: express.Request, res: express.Response, _next: express.NextFunction) {
  const ctx = withRequestContext(req);
  const status = Number(err?.statusCode) || 500;
  const code = err?.code;
  const message = status === 500 ? 'Internal Server Error' : (err?.message || 'Request failed');

  if (status >= 500) {
    log('error', 'Unhandled error', {
      requestId: (req as any).requestId,
      err: { message: err?.message, name: err?.name, stack: err?.stack },
      status
    });
  } else {
    ctx.warn(message, { code, status });
  }

  res.status(status).json({
    error: message,
    ...(code ? { code } : {})
  });
}

