For multiple tenants use like below 
const tenantId = "tenant123"; // this comes from auth/session
const userId = "42";

const cacheKey = `${tenantId}:user:${userId}`;
await redis.set(cacheKey, JSON.stringify(user), "EX", 60);
