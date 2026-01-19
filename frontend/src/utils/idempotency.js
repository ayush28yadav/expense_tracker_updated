/**
 * Generates a unique idempotency key for expense requests
 * Ensures that retried requests won't create duplicate expenses
 */
export function generateIdempotencyKey() {
  return `expense_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Stores idempotency key and response for request caching
 * Useful for offline-first scenarios
 */
const requestCache = new Map();

export function cacheRequest(key, data) {
  requestCache.set(key, {
    data,
    timestamp: Date.now(),
  });
}

export function getCachedRequest(key) {
  return requestCache.get(key);
}

export function clearCache() {
  requestCache.clear();
}
