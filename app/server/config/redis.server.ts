import { createClient } from "redis"

type RedisClient = Awaited<ReturnType<typeof createRedisClient>>

declare global {
  var __redisClient: RedisClient | undefined
}

async function createRedisClient() {
  const client = createClient({
    url: process.env.REDIS_URL,
    // redis v6 defaults to RESP3, which needs Redis server 6+
    RESP: 2
  })

  client.on("connect", () => console.log("Redis client connected"))
  client.on("error", (err) => console.log(`Redis error: ${err}`))

  await client.connect()
  return client
}

export async function getRedisClient(): Promise<RedisClient> {
  if (!global.__redisClient) {
    global.__redisClient = await createRedisClient()
  }
  return global.__redisClient
}
