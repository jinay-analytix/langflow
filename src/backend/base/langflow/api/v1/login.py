from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.security import OAuth2PasswordRequestForm

from langflow.api.utils import DbSession
from langflow.api.v1.schemas import Token
from langflow.services.auth.utils import (
    create_refresh_token,
)
from langflow.services.deps import get_settings_service

router = APIRouter(tags=["Login"])


@router.post("/login", response_model=Token)
async def login_to_get_access_token(
    response: Response,  # noqa: ARG001
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],  # noqa: ARG001
    db: DbSession,  # noqa: ARG001
):
    """Username/password login is disabled. Use Microsoft SSO instead."""
    settings_service = get_settings_service()

    # Check if Microsoft OAuth is enabled
    if not settings_service.auth_settings.MICROSOFT_ENABLED:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=(
                "Username/password authentication is disabled. Microsoft SSO authentication "
                "is not configured. Please contact your administrator."
            ),
        )

    # Always reject username/password login
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Username/password authentication is disabled. Please use Microsoft SSO authentication instead.",
    )


@router.get("/auto_login")
async def auto_login(response: Response, db: DbSession):  # noqa: ARG001
    """Auto-login is disabled. Only Microsoft SSO authentication is allowed."""
    settings_service = get_settings_service()

    # Check if Microsoft OAuth is enabled
    if not settings_service.auth_settings.MICROSOFT_ENABLED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "message": (
                    "Auto login is disabled and Microsoft SSO is not configured. Please contact your administrator."
                ),
                "auto_login": False,
            },
        )

    # Always reject auto-login
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail={"message": "Auto login is disabled. Please use Microsoft SSO authentication.", "auto_login": False},
    )


@router.post("/refresh")
async def refresh_token(
    request: Request,
    response: Response,
    db: DbSession,
):
    auth_settings = get_settings_service().auth_settings

    token = request.cookies.get("refresh_token_lf")

    if token:
        tokens = await create_refresh_token(token, db)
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
        return tokens
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid refresh token",
        headers={"WWW-Authenticate": "Bearer"},
    )


@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("refresh_token_lf")
    response.delete_cookie("access_token_lf")
    response.delete_cookie("apikey_tkn_lflw")
    return {"message": "Logout successful"}
