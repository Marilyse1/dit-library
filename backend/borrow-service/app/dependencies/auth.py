from uuid import UUID

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.security import decode_access_token


bearer_scheme = HTTPBearer()


def require_admin(
    credentials: HTTPAuthorizationCredentials = Depends(
        bearer_scheme
    )
):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Token invalide ou expiré",
        headers={
            "WWW-Authenticate": "Bearer"
        }
    )

    try:
        payload = decode_access_token(
            credentials.credentials
        )

        user_id = payload.get("sub")
        role = payload.get("role")

        if not user_id:
            raise credentials_exception

        UUID(user_id)

        if role != "ADMIN":
            raise HTTPException(
                status_code=403,
                detail="Accès réservé aux administrateurs"
            )

        return {
            "id": user_id,
            "role": role
        }

    except HTTPException:
        raise

    except (
        jwt.InvalidTokenError,
        ValueError
    ):
        raise credentials_exception