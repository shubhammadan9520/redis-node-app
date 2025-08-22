const express = require("express");
const Redis = require("ioredis");

const app = express();
const PORT = 3000;

// Redis configuration (Use host according to local or AWS)
const redis = new Redis({
  host: process.env.REDIS_HOST || "127.0.0.1", // local default
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || null, // only if AUTH enabled in AWS
  tls: process.env.REDIS_TLS === "true" ? {} : undefined, // enable TLS for AWS
});

// API with caching
app.get("/user/:id", async (req, res) => {
  const userId = req.params.id;

  // 1. Check cache
  const cachedUser = await redis.get(`user:${userId}`);
  if (cachedUser) {
    console.log("Cache hit ✅");
    return res.json(JSON.parse(cachedUser));
  }

  console.log("Cache miss ❌");

  // 2. Fake DB fetch (simulate delay)
  const user = { id: userId, name: "User " + userId };
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // 3. Save to Redis with 30 sec expiry
  await redis.set(`user:${userId}`, JSON.stringify(user), "EX", 30);

  res.json(user);
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
