const express = require("express");
const Redis = require("ioredis");

const app = express();
const redis = new Redis(); // defaults to localhost:6379
const PORT = 3000;

// Simple API with caching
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
