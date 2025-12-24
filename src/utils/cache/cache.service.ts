import { Cron, CronExpression } from "@nestjs/schedule";
import { Injectable } from "@nestjs/common";

@Injectable()
export class CacheService {
    private cache = new Map<string, { data: any; expires: number }>();
    private readonly MAX_SIZE = 10000;
    private readonly MAX_MEMORY_MB = 500;

    get(key: string): any | undefined {
        const cacheData = this.cache.get(key);
        if (cacheData && cacheData.expires > Date.now()) {
            return cacheData.data;
        }
        return undefined;
    }

    set(key: string, data: any, ttl: number): void {
        if (this.cache.size >= this.MAX_SIZE) {
            this.privateEvictOldest();
        }

        try {
            const dataSize = JSON.stringify(data).length;
            const currentMemoryMB = this.estimateMemoryMB();

            if (currentMemoryMB + (dataSize / 1024 / 1024) > this.MAX_MEMORY_MB) {
                this.privateEvictOldest();
            }

            this.cache.set(key, {
                data,
                expires: Date.now() + (ttl * 1000),
            });
        } catch (error) {
            console.warn('Failed to cache response due to serialization error:', error);
        }
    }

    invalidate(patterns: string[]): void {
        for (const pattern of patterns) {
            for (const key of this.cache.keys()) {
                if (this.matchPattern(key, pattern)) {
                    this.cache.delete(key);
                }
            }
        }
    }

    private matchPattern(key: string, pattern: string): boolean {
        if (pattern.includes('*')) {
            const escapedPattern = pattern
                .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
                .replace(/\*/g, '.*');
            const regex = new RegExp(`^${escapedPattern}$`);
            return regex.test(key);
        }

        const escapedPattern = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`^${escapedPattern}$|:${escapedPattern}:|:${escapedPattern}$|^${escapedPattern}:`);
        return regex.test(key);
    }

    private privateEvictOldest() {
        const entries = Array.from(this.cache.entries())
            .sort((a, b) => a[1].expires - b[1].expires);

        const toRemove = Math.floor(entries.length * 0.1);
        for (let i = 0; i < toRemove; i++) {
            this.cache.delete(entries[i][0]);
        }
    }

    private estimateMemoryMB(): number {
        let total = 0;
        for (const [key, value] of this.cache.entries()) {
            try {
                total += key.length + JSON.stringify(value.data).length;
            } catch (error) {
                total += key.length;
            }
        }
        return total / 1024 / 1024;
    }

    @Cron(CronExpression.EVERY_5_MINUTES)
    private cleanup() {
        const now = Date.now();
        for (const [key, value] of this.cache.entries()) {
            if (value.expires <= now) {
                this.cache.delete(key);
            }
        }
    }
}