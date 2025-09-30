"""Custom Hello Langflow endpoint for development testing."""

from fastapi import APIRouter
from pydantic import BaseModel

# Create router with custom tag
router = APIRouter(tags=["Custom", "Hello"])


class HelloResponse(BaseModel):
    """Response model for the hello endpoint."""

    message: str
    status: str
    version: str


@router.get("/hello", response_model=HelloResponse)
async def hello_langflow():
    """Return a friendly greeting message from Langflow.

    This is a custom endpoint for testing and development purposes.

    Returns:
        HelloResponse: A friendly greeting with status information
    """
    return HelloResponse(message="Hello Langflow! 🚀", status="success", version="custom-dev")


@router.get("/hello/world")
async def hello_world():
    """Simple hello world endpoint.

    Returns:
        dict: Simple greeting message
    """
    return {"greeting": "Hello, World!", "from": "Langflow Development Server", "emoji": "👋"}


@router.get("/hello/{name}")
async def hello_name(name: str):
    """Personalized greeting endpoint.

    Args:
        name (str): Name to greet

    Returns:
        dict: Personalized greeting message
    """
    return {"message": f"Hello {name}, welcome to Langflow! 🎉", "personalized": True, "timestamp": "2025-09-22"}
