import redis.asyncio as redis

from fastapi import Depends
from fastapi_limiter.depends import RateLimiter


# Redis Connection
redis_client = redis.Redis(
    host="localhost",
    port=6379,
    db=0,
    decode_responses=True
)


# Rate Limits
login_rate_limit = Depends(
    RateLimiter(times=5, seconds=60)
)

admin_rate_limit = Depends(
    RateLimiter(times=5, seconds=900)
)
