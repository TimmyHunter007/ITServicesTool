import { z } from 'zod';
import type { ApiResponse, Pagination } from '../types';
/**
 * Creates a successful API response
 */
export declare function createSuccessResponse<T>(data: T, message?: string): ApiResponse<T>;
/**
 * Creates an error API response
 */
export declare function createErrorResponse(error: string, message?: string): ApiResponse<never>;
/**
 * Creates pagination metadata
 */
export declare function createPagination(page: number, limit: number, total: number): Pagination;
/**
 * Validates and sanitizes input data using Zod schema
 */
export declare function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): T;
/**
 * Safely validates input data and returns result or error
 */
export declare function safeValidateInput<T>(schema: z.ZodSchema<T>, data: unknown): {
    success: true;
    data: T;
} | {
    success: false;
    error: string;
};
/**
 * Generates a random UUID
 */
export declare function generateUUID(): string;
/**
 * Formats a date for display
 */
export declare function formatDate(date: Date | string): string;
/**
 * Formats a relative time (e.g., "2 hours ago")
 */
export declare function formatRelativeTime(date: Date | string): string;
/**
 * Debounces a function call
 */
export declare function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void;
/**
 * Throttles a function call
 */
export declare function throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void;
/**
 * Deep clones an object
 */
export declare function deepClone<T>(obj: T): T;
/**
 * Checks if a string is a valid email
 */
export declare function isValidEmail(email: string): boolean;
/**
 * Checks if a string is a valid UUID
 */
export declare function isValidUUID(uuid: string): boolean;
/**
 * Sanitizes HTML content to prevent XSS
 */
export declare function sanitizeHtml(html: string): string;
/**
 * Converts bytes to human readable format
 */
export declare function formatBytes(bytes: number, decimals?: number): string;
/**
 * Generates a random string
 */
export declare function generateRandomString(length: number): string;
//# sourceMappingURL=index.d.ts.map