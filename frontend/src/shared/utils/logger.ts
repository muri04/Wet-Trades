/**
 * Structured Logger Utility
 * Production-safe logging with debug mode support
 */

const isDev = import.meta.env.DEV;
const DEBUG = import.meta.env.VITE_DEBUG === 'true';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  context?: string;
  [key: string]: unknown;
}

/**
 * Format log message with optional context
 */
function formatMessage(level: LogLevel, message: string, ctx?: LogContext): string {
  const prefix = ctx?.context ? `[${ctx.context}]` : '';
  return `${prefix} ${message}`.trim();
}

/**
 * Structured logger with development-only debug/info logs
 */
export const logger = {
  /**
   * Debug level - only in development with DEBUG flag
   */
  debug: (message: string, ctx?: LogContext) => {
    if (isDev && DEBUG) {
      const { context, ...data } = ctx || {};
      const hasData = Object.keys(data).length > 0;
      if (hasData) {
        console.log(formatMessage('debug', message, ctx), data);
      } else {
        console.log(formatMessage('debug', message, ctx));
      }
    }
  },

  /**
   * Info level - only in development
   */
  info: (message: string, ctx?: LogContext) => {
    if (isDev) {
      const { context, ...data } = ctx || {};
      const hasData = Object.keys(data).length > 0;
      if (hasData) {
        console.info(formatMessage('info', message, ctx), data);
      } else {
        console.info(formatMessage('info', message, ctx));
      }
    }
  },

  /**
   * Warning level - always shown
   */
  warn: (message: string, ctx?: LogContext) => {
    const { context, ...data } = ctx || {};
    const hasData = Object.keys(data).length > 0;
    if (hasData) {
      console.warn(formatMessage('warn', message, ctx), data);
    } else {
      console.warn(formatMessage('warn', message, ctx));
    }
  },

  /**
   * Error level - always shown with full context
   */
  error: (message: string, error?: unknown, ctx?: LogContext) => {
    const { context, ...data } = ctx || {};
    const hasData = Object.keys(data).length > 0;
    const formatted = formatMessage('error', message, ctx);
    
    if (error && hasData) {
      console.error(formatted, { error, ...data });
    } else if (error) {
      console.error(formatted, error);
    } else if (hasData) {
      console.error(formatted, data);
    } else {
      console.error(formatted);
    }
  },

  /**
   * API-specific debug logging (only when DEBUG is enabled)
   */
  api: (method: string, endpoint: string, ctx?: LogContext) => {
    if (isDev && DEBUG) {
      const { context, ...data } = ctx || {};
      console.log(`[API] ${method.toUpperCase()} ${endpoint}`, data);
    }
  },
};

export default logger;
