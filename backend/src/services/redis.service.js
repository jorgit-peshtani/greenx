import { createClient } from 'redis';

let redisClient = null;
let isMock = false;
const memoryCache = new Map();

export async function initializeRedis() {
    try {
        redisClient = createClient({
            socket: {
                host: process.env.REDIS_HOST || 'localhost',
                port: parseInt(process.env.REDIS_PORT) || 6379,
                connectTimeout: 5000,
                reconnectStrategy: false // STOP RETRYING for demo
            },
            password: process.env.REDIS_PASSWORD || undefined
        });

        redisClient.on('error', (err) => {
            console.warn('Redis Client Warning (using Memory Fallback):', err.message);
            isMock = true;
        });

        await redisClient.connect();
        console.log('✓ Redis client connected');
        return redisClient;
    } catch (error) {
        console.warn('⚠️ Redis not found. Using In-Memory Fallback for Demo.');
        isMock = true;
        redisClient = { 
            setEx: async (k, e, v) => memoryCache.set(k, v),
            get: async (k) => memoryCache.get(k),
            del: async (k) => memoryCache.delete(k),
            keys: async (p) => Array.from(memoryCache.keys()).filter(k => k.includes(p.replace('*', '')))
        };
        return redisClient;
    }
}

export function getRedisClient() {
    if (!redisClient) {
        throw new Error('Redis client not initialized');
    }
    return redisClient;
}

// Cache helper functions
export async function setCache(key, value, expirationInSeconds = 3600) {
    try {
        await redisClient.setEx(key, expirationInSeconds, JSON.stringify(value));
    } catch (error) {
        console.error('Redis set error:', error);
    }
}

export async function getCache(key) {
    try {
        const data = await redisClient.get(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Redis get error:', error);
        return null;
    }
}

export async function deleteCache(key) {
    try {
        await redisClient.del(key);
    } catch (error) {
        console.error('Redis delete error:', error);
    }
}

export async function clearCacheByPattern(pattern) {
    try {
        const keys = await redisClient.keys(pattern);
        if (keys.length > 0) {
            await redisClient.del(keys);
        }
    } catch (error) {
        console.error('Redis clear pattern error:', error);
    }
}
