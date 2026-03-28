from .database import SessionLocal
from sqlalchemy.orm import Session
import redis
import os

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", "6379"))

class DummyRedis:
    def __init__(self):
        self.data = {}
    def get(self, key):
        return self.data.get(key)
    def set(self, key, value):
        self.data[key] = value

try:
    redis_client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=0, socket_timeout=1)
    redis_client.ping()
except (redis.exceptions.ConnectionError, redis.exceptions.TimeoutError):
    print("WARNING: Redis not running. Falling back to dummy caching.")
    redis_client = DummyRedis()

def get_db():
    db: Session = SessionLocal()
    try:
        yield db
    finally:
        db.close()
