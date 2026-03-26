const LEVELS = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const DEFAULT_LEVEL = (process.env.NODE_ENV || 'development') === 'development' ? 'debug' : 'info';
const LOG_LEVEL = (process.env.LOG_LEVEL || DEFAULT_LEVEL).toLowerCase();
const CURRENT = LEVELS[LOG_LEVEL] ?? LEVELS[DEFAULT_LEVEL];

const SENSITIVE_KEYS = new Set([
  'password',
  'pass',
  'pwd',
  'token',
  'accessToken',
  'refreshToken',
  'authorization',
  'cookie',
  'set-cookie',
  'jwt',
  'secret',
  'db_password',
  'dbpassword',
]);

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]';
}

function redact(value, depth = 0) {
  if (value == null) return value;
  if (depth > 4) return '[Truncated]';

  if (typeof value === 'string') {
    if (value.length > 500) return `${value.slice(0, 500)}…`;
    return value;
  }

  if (Array.isArray(value)) {
    if (value.length > 50) return [...value.slice(0, 50), '[Truncated]'];
    return value.map((v) => redact(v, depth + 1));
  }

  if (isPlainObject(value)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEYS.has(k.toLowerCase())) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = redact(v, depth + 1);
      }
    }
    return out;
  }

  if (value instanceof Error) {
    const base = {
      name: value.name,
      message: value.message,
      code: value.code,
    };

    if ((process.env.NODE_ENV || 'development') === 'development') {
      base.stack = value.stack;
    }

    return base;
  }

  return value;
}

function shouldLog(level) {
  return (LEVELS[level] ?? 100) >= CURRENT;
}

function write(level, msg, meta) {
  if (!shouldLog(level)) return;

  const safeMeta = meta === undefined ? undefined : redact(meta);
  const ts = new Date().toISOString();

  if (safeMeta === undefined) {
    // eslint-disable-next-line no-console
    console[level](`[${ts}] ${msg}`);
  } else {
    // eslint-disable-next-line no-console
    console[level](`[${ts}] ${msg}`, safeMeta);
  }
}

export const logger = {
  debug: (msg, meta) => write('debug', msg, meta),
  info: (msg, meta) => write('info', msg, meta),
  warn: (msg, meta) => write('warn', msg, meta),
  error: (msg, meta) => write('error', msg, meta),
};
