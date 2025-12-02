from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    ADMIN = "admin"
    USER = "user"

class UserBase(BaseModel):
    nombre: str
    edad: int
    correo: EmailStr
    
    @validator('edad')
    def validate_age(cls, v):
        if v < 0 or v > 120:
            raise ValueError('La edad debe estar entre 0 y 120 años')
        return v

class UserCreate(UserBase):
    contrasena: str
    
    @validator('contrasena')
    def validate_password(cls, v):
        if len(v) < 6:
            raise ValueError('La contraseña debe tener al menos 6 caracteres')
        return v

class UserResponse(UserBase):
    id_usuario: int
    id_rol: int
    rol: str
    fecha_registro: datetime

class UserLogin(BaseModel):
    correo: EmailStr
    contrasena: str
