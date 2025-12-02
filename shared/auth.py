from jose import jwt, JWTError
from datetime import datetime, timedelta
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import os
from typing import Optional
import logging

# Configuración de logs
logger = logging.getLogger("auth_service")

# Configuración JWT
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "cinemagic-secret-key-2024")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 120

security = HTTPBearer()

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: int = payload.get("sub")
        if user_id is None:
            logger.error("Token decodificado pero sin 'sub' (user_id)")
            raise HTTPException(status_code=401, detail="Token inválido: falta ID")
        return payload
    except JWTError as e:
        # AQUÍ ESTÁ LA CLAVE: Imprimimos el error exacto en los logs
        logger.error(f"Error verificando token: {str(e)}")
        raise HTTPException(status_code=401, detail="Token inválido o expirado")

def require_admin(token_data: dict = Depends(verify_token)):
    if token_data.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado")
    return token_data

def get_current_user(token_data: dict = Depends(verify_token)):
    return {
        "id_usuario": int(token_data.get("sub")),
        "correo": token_data.get("email"),
        "rol": token_data.get("role"),
        "nombre": token_data.get("name")
    }