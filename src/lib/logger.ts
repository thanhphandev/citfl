/**
 * Server-side logger for secure error logging
 * Logs structured error data without exposing sensitive details to clients
 */

type ErrorContext = Record<string, unknown>;

/**
 * Log an action error securely on server
 * @param module - Module name (e.g., 'User', 'Department')
 * @param operation - Operation name (e.g., 'createUser', 'getDepartments')
 * @param error - The error object
 * @param context - Optional context data for debugging
 */
export function logActionError(
    module: string,
    operation: string,
    error: unknown,
    context?: ErrorContext
): void {
    console.error(`[${module} Action Error] ${operation}`, {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        context,
        timestamp: new Date().toISOString(),
    });
}

/**
 * Log a general error with context
 */
export function logError(
    message: string,
    error: unknown,
    context?: ErrorContext
): void {
    console.error(`[Error] ${message}`, {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        context,
        timestamp: new Date().toISOString(),
    });
}
