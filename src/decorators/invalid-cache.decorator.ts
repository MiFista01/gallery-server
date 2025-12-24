import { CacheInterceptor } from './../interceptors/cache/cache.interceptor';
import { SetMetadata } from '@nestjs/common';
export const INVALIDATE_CACHE_KEY = 'invalidate_cache_options';
export interface InvalidateCacheOptions {
  patterns: string[];
}

/**
 * Cache invalidation decorator for clearing cached responses
 * 
 * Invalidates cache entries matching specified patterns before executing the method.
 * Supports dynamic route parameters and wildcard patterns for flexible cache clearing.
 * 
 * @param patterns - Array of cache key patterns to invalidate
 * 
 * @example
 * ```
 * // Invalidate specific cache entry
 * ⁣@Patch(':id')
 * ⁣@InvalidCache(['bank:{id}'])
 * update(⁣@Param('id') id: number, ⁣@Body() dto: UpdateBankDto) {
 *   return this.bankService.update(id, dto);
 * }
 * ```
 * @example
 * ```
 * // Invalidate with wildcard pattern
 * ⁣@Patch(':id')
 * ⁣@InvalidCache(['bank:{id}:*'])
 * update(⁣@Param('id') id: number, ⁣@Body() dto: UpdateBankDto) {
 *   return this.bankService.update(id, dto);
 * }
 * ```
 * @example
 * ```
 * // Invalidate multiple patterns
 * ⁣@Post('sell-items')
 * ⁣@InvalidCache(['bank:*', 'user:{userId}:bank'])
 * sellItems(
 *   ⁣@Req() req: ReqWithUser,
 *   ⁣@Body() dto: SellItemsDto
 * ) {
 *   return this.bankService.sellItems(dto.items, req.user.userId);
 * }
 * ```
 * @example
 * ```
 * // Invalidate with dynamic parameters
 * ⁣@Delete(':id')
 * ⁣@InvalidCache(['bank:{id}', 'bank:{id}:items:*', 'bank:{id}:stats'])
 * remove(@Param('id') id: number) {
 *   return this.bankService.remove(id);
 * }
 * // Invalidates multiple related cache entries
 * ```
 * @example
 * ```
 * // Global invalidation pattern (use with caution!)
 * ⁣@Post('reset-all')
 * ⁣⁣@InvalidCache(['*'])
 * resetAll() {
 *   return this.bankService.resetAll();
 * }
 * // Invalidates ALL cache entries
 * ```
 * @remarks
 * - Patterns support dynamic route parameters: {id}, {userId}, :id, :userId
 * - Wildcard (*) matches any characters
 * - Multiple patterns can be specified for comprehensive cache clearing
 * - Invalidation happens BEFORE method execution
 * 
 * @see {@link Cache} for cache configuration
 * @see {@link CacheInterceptor} for cache implementation
 */
export const InvalidCache = (patterns: string[]) =>
  SetMetadata(INVALIDATE_CACHE_KEY, { patterns });
