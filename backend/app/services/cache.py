import redis.asyncio as redis
from typing import Optional, Any
from app.config import settings


class CacheService:
    def __init__(self):
        self.client: Optional[redis.Redis] = None
    
    async def connect(self):
        self.client = redis.from_url(settings.REDIS_URL, encoding="utf-8", decode_responses=True)
    
    async def disconnect(self):
        if self.client:
            await self.client.close()
    
    async def get(self, key: str) -> Optional[str]:
        if not self.client:
            return None
        return await self.client.get(key)
    
    async def set(self, key: str, value: str, expire: int = 3600) -> bool:
        if not self.client:
            return False
        return await self.client.setex(key, expire, value)
    
    async def delete(self, key: str) -> bool:
        if not self.client:
            return False
        return await self.client.delete(key) > 0
    
    async def exists(self, key: str) -> bool:
        if not self.client:
            return False
        return await self.client.exists(key) > 0


cache_service = CacheService()
