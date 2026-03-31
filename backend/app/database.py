import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

dotenv_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".env"))
load_dotenv(dotenv_path)

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
MONGODB_DB = os.getenv("MONGODB_DB", "nexusai")

client = AsyncIOMotorClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
db = client[MONGODB_DB]
users_collection = db["users"]
profiles_collection = db["profiles"]
certifications_collection = db["certifications"]
cert_plans_collection = db["user_cert_plan"]
