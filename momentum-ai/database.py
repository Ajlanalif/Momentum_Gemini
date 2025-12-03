# database.py
import os
import httpx
from typing import List, Dict, Any
# Disable ChromaDB telemetry before importing chromadb
os.environ["ANONYMIZED_TELEMETRY"] = "False"

import chromadb
from config import VECTOR_DIR

# Backend URL for fetching user data
BACKEND_URL = os.getenv("MOMENTUM_DB_URL", "http://backend:5000")

# Chroma client (updated for new API) with telemetry disabled
chroma_client = chromadb.PersistentClient(path=VECTOR_DIR)
COLLECTION_NAME = "momentum_docs"

try:
    collection = chroma_client.get_collection(name=COLLECTION_NAME)
except:
    collection = chroma_client.create_collection(name=COLLECTION_NAME)


async def get_user_courses(user_id: str) -> List[Dict[str, Any]]:
    """
    Fetch user's courses from the backend API.
    Returns a list of course dictionaries with id, name, code.
    
    Note: This is an internal call and may return empty if backend auth is required.
    The extraction will still work - course matching is optional.
    """
    try:
        async with httpx.AsyncClient() as client:
            # Try to get courses from backend API
            # Note: This endpoint requires authentication, so it may fail for internal calls
            # In that case, we return empty list and document extraction continues without course matching
            response = await client.get(
                f"{BACKEND_URL}/api/academics",
                params={"userId": user_id},
                timeout=10.0
            )
            if response.status_code == 200:
                data = response.json()
                # Handle both direct array and wrapped response
                courses = []
                if isinstance(data, list):
                    courses = data
                elif isinstance(data, dict) and "courses" in data:
                    courses = data["courses"]
                elif isinstance(data, dict) and "data" in data:
                    courses = data["data"]
                
                # Map to standard format (handle both courseName and name)
                return [
                    {
                        "id": c.get("id"),
                        "name": c.get("courseName") or c.get("name"),
                        "code": c.get("courseCode") or c.get("code")
                    }
                    for c in courses
                ]
            print(f"Backend returned status {response.status_code} for courses fetch")
            return []
    except Exception as e:
        print(f"Error fetching user courses (non-critical): {e}")
        return []

