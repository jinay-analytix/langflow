"""Microsoft OAuth authentication endpoints."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Header, HTTPException, Response, status

from langflow.api.utils import DbSession
from langflow.api.v1.schemas import Token
from langflow.initial_setup.setup import get_or_create_default_folder
from langflow.services.auth.microsoft_oauth import MicrosoftOAuthService
from langflow.services.auth.utils import create_user_tokens
from langflow.services.deps import get_settings_service, get_variable_service

router = APIRouter(tags=["Microsoft Authentication"])


@router.post("/auth/microsoft", response_model=Token)
async def microsoft_login(
    response: Response,
    authorization: Annotated[str, Header(description="Bearer <microsoft_access_token>")],
    db: DbSession,
):
    """Microsoft SSO Login Endpoint.

    Frontend sends Microsoft access token in Authorization header.
    Backend validates with Microsoft Graph and generates Langflow JWT tokens.

    Args:
        response: FastAPI response object for setting cookies
        authorization: Authorization header with Bearer token
        db: Database session

    Returns:
        Token: JWT access and refresh tokens

    Raises:
        HTTPException: If Microsoft authentication fails
    """
    settings_service = get_settings_service()

    # Check if Microsoft OAuth is enabled
    if not settings_service.auth_settings.MICROSOFT_ENABLED:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Microsoft OAuth authentication is not enabled"
        )

    # Extract token from Authorization header
    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Authorization header format. Expected: Bearer <token>",
        )

    microsoft_token = authorization[7:]  # Remove "Bearer " prefix

    if not microsoft_token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Microsoft access token is required")

    # Initialize Microsoft OAuth service
    microsoft_service = MicrosoftOAuthService(settings_service)

    try:
        # Validate token with Microsoft Graph API and get user info
        user_info = await microsoft_service.validate_token_with_graph(microsoft_token)
        # print(user_info)
        # Create or get existing user
        user = await microsoft_service.create_or_get_user(user_info, db)
        # print(user)
        if not user.is_active:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User account is inactive")

        # Generate Langflow JWT tokens (same as normal login)
        tokens = await create_user_tokens(user_id=user.id, db=db, update_last_login=True)
        # Set HTTP cookies (same as normal login)
        auth_settings = settings_service.auth_settings

        response.set_cookie(
            "refresh_token_lf",
            tokens["refresh_token"],
            httponly=auth_settings.REFRESH_HTTPONLY,
            samesite=auth_settings.REFRESH_SAME_SITE,
            secure=auth_settings.REFRESH_SECURE,
            expires=auth_settings.REFRESH_TOKEN_EXPIRE_SECONDS,
            domain=auth_settings.COOKIE_DOMAIN,
        )

        response.set_cookie(
            "access_token_lf",
            tokens["access_token"],
            httponly=auth_settings.ACCESS_HTTPONLY,
            samesite=auth_settings.ACCESS_SAME_SITE,
            secure=auth_settings.ACCESS_SECURE,
            expires=auth_settings.ACCESS_TOKEN_EXPIRE_SECONDS,
            domain=auth_settings.COOKIE_DOMAIN,
        )

        response.set_cookie(
            "apikey_tkn_lflw",
            str(user.store_api_key),
            httponly=auth_settings.ACCESS_HTTPONLY,
            samesite=auth_settings.ACCESS_SAME_SITE,
            secure=auth_settings.ACCESS_SECURE,
            expires=None,  # Set to None to make it a session cookie
            domain=auth_settings.COOKIE_DOMAIN,
        )

        # Initialize user variables and create default project
        await get_variable_service().initialize_user_variables(user.id, db)
        _ = await get_or_create_default_folder(db, user.id)

        return tokens  # noqa: TRY300

    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        # Handle any unexpected errors
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error during Microsoft authentication",
        ) from e


@router.get("/auth/microsoft/status")
async def microsoft_auth_status():
    """Get Microsoft OAuth configuration status.

    Returns information about whether Microsoft OAuth is enabled and configured.
    This endpoint can be used by frontend to determine if Microsoft login should be shown.

    Returns:
        dict: Microsoft OAuth status and configuration
    """
    settings_service = get_settings_service()
    microsoft_service = MicrosoftOAuthService(settings_service)

    return {
        "enabled": microsoft_service.is_enabled(),
        # "tenant_id": settings_service.auth_settings.MICROSOFT_TENANT_ID,
        # "client_id": settings_service.auth_settings.MICROSOFT_CLIENT_ID,
        # Don't expose client_secret for security reasons
    }
