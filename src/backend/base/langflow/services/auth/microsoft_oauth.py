"""Microsoft OAuth service for handling authentication with Microsoft Graph API."""

from __future__ import annotations

from typing import TYPE_CHECKING

import aiohttp
from fastapi import HTTPException, status
from lfx.log.logger import logger

from langflow.api.v1.schemas import MicrosoftUserInfo
from langflow.services.database.models.user.crud import get_user_by_username
from langflow.services.database.models.user.model import User

if TYPE_CHECKING:
    from lfx.services.settings.service import SettingsService
    from sqlalchemy.ext.asyncio import AsyncSession


class MicrosoftOAuthService:
    """Service for handling Microsoft OAuth authentication."""

    def __init__(self, settings_service: SettingsService):
        """Initialize the Microsoft OAuth service.

        Args:
            settings_service: The settings service containing Microsoft OAuth configuration
        """
        self.settings = settings_service.auth_settings
        self.microsoft_graph_url = "https://graph.microsoft.com/v1.0/me"

    def is_enabled(self) -> bool:
        """Check if Microsoft OAuth is enabled and properly configured.

        Returns:
            bool: True if Microsoft OAuth is enabled and configured, False otherwise
        """
        return (
            self.settings.MICROSOFT_ENABLED
            and self.settings.MICROSOFT_TENANT_ID is not None
            and self.settings.MICROSOFT_CLIENT_ID is not None
            and self.settings.MICROSOFT_CLIENT_SECRET is not None
        )

    async def validate_token_with_graph(self, access_token: str) -> MicrosoftUserInfo:
        """Validate Microsoft access token with Microsoft Graph API.

        Args:
            access_token: The Microsoft access token to validate

        Returns:
            MicrosoftUserInfo: User information from Microsoft Graph API

        Raises:
            HTTPException: If token validation fails
        """
        if not self.is_enabled():
            raise HTTPException(
                status_code=status.HTTP_501_NOT_IMPLEMENTED,
                detail="Microsoft OAuth is not enabled or properly configured",
            )

        headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}

        try:
            async with (
                aiohttp.ClientSession() as session,
                session.get(self.microsoft_graph_url, headers=headers) as response,
            ):
                http_ok = 200
                http_unauthorized = 401
                if response.status == http_ok:
                    user_data = await response.json()
                    logger.info("Successfully validated Microsoft token")
                    return MicrosoftUserInfo(**user_data)
                if response.status == http_unauthorized:
                    logger.warning("Invalid Microsoft access token")
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid Microsoft access token"
                    )
                    error_text = await response.text()
                    logger.error(f"Microsoft Graph API error: {response.status} - {error_text}")
                    raise HTTPException(
                        status_code=status.HTTP_502_BAD_GATEWAY,
                        detail="Failed to validate token with Microsoft Graph API",
                    )
        except aiohttp.ClientError as e:
            logger.error(f"Network error while validating Microsoft token: {e}")
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY, detail="Network error while validating Microsoft token"
            ) from e
        except Exception as e:
            logger.error(f"Unexpected error during Microsoft token validation: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Internal server error during Microsoft authentication",
            ) from e

    async def create_or_get_user(self, user_info: MicrosoftUserInfo, db: AsyncSession) -> User:
        """Create a new user or get existing user based on Microsoft user information.

        Args:
            user_info: Microsoft user information from Graph API
            db: Database session

        Returns:
            User: The created or existing user

        Raises:
            HTTPException: If user creation fails
        """
        # Use mail field if available, otherwise fall back to userPrincipalName
        email = user_info.mail or user_info.userPrincipalName

        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="No valid email found in Microsoft user information"
            )

        # Check if user already exists
        existing_user = await get_user_by_username(db, email)

        if existing_user:
            logger.info(f"Found existing user for Microsoft authentication: {email}")
            return existing_user

        # Create new user
        try:
            new_user = User(
                username=email,
                password="",  # No password for Microsoft users
                is_active=True,  # Microsoft users are active by default
                is_superuser=False,  # Regular users by default
                # Store Microsoft user ID for future reference if needed
                # You could add a microsoft_user_id field to User model if desired
            )

            db.add(new_user)
            await db.commit()
            await db.refresh(new_user)

            logger.info(f"Created new user from Microsoft authentication: {email}")
            return new_user  # noqa: TRY300

        except Exception as e:
            await db.rollback()
            logger.error(f"Failed to create user from Microsoft authentication: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create user account"
            ) from e
