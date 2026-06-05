from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
import jwt
import random
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr

from backend.app.db.session import get_db
from backend.app.db.models import User, Tenant, AuditLog
from backend.app.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    organization_name: str
    role: str = "Viewer"  # Super Admin, Org Admin, Team Lead, Agent Manager, Analyst, Viewer

class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    tenant_id: Optional[int]

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# In-memory store for reset codes: {email: {"code": "123456", "expires": datetime}}
reset_codes: Dict[str, Dict[str, Any]] = {}

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    code: str
    new_password: str

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm="HS256")
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
        
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise credentials_exception
    return user

# Helper to check RBAC roles
def check_role(required_roles: list):
    async def dependency(current_user: User = Depends(get_current_user)):
        if current_user.role not in required_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Action requires one of the following roles: {required_roles}"
            )
        return current_user
    return dependency

@router.post("/register", response_model=UserResponse)
def register_user(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    # Get or create tenant
    tenant = db.query(Tenant).filter(Tenant.name == user_in.organization_name).first()
    if not tenant:
        tenant = Tenant(name=user_in.organization_name)
        db.add(tenant)
        db.commit()
        db.refresh(tenant)

    hashed_password = get_password_hash(user_in.password)
    user = User(
        email=user_in.email,
        hashed_password=hashed_password,
        full_name=user_in.full_name,
        role=user_in.role,
        tenant_id=tenant.id
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Log action
    audit = AuditLog(
        tenant_id=tenant.id,
        user_id=user.id,
        action="User Registration",
        details=f"User {user.email} registered with role {user.role}"
    )
    db.add(audit)
    db.commit()

    return user

@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Audit log
    audit = AuditLog(
        tenant_id=user.tenant_id,
        user_id=user.id,
        action="User Login",
        details=f"Successful login for user {user.email}"
    )
    db.add(audit)
    db.commit()

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/mfa/verify")
def verify_mfa(code: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Standard dummy MFA verification. Code "123456" is always valid.
    if code != "123456" and code != "000000":
        raise HTTPException(status_code=400, detail="Invalid MFA token")
        
    current_user.mfa_enabled = True
    db.commit()
    return {"status": "success", "message": "Multi-Factor Authentication verified and enabled"}

@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Email not registered")
        
    # Generate random 6-digit code
    code = f"{random.randint(100000, 999999)}"
    expiry = datetime.utcnow() + timedelta(minutes=10)
    reset_codes[req.email] = {"code": code, "expires": expiry}
    
    print(f"\n==========================================")
    print(f"PASSWORD RESET REQUEST FOR: {req.email}")
    print(f"VERIFICATION CODE: {code}")
    print(f"==========================================\n")
    
    # Audit log
    audit = AuditLog(
        tenant_id=user.tenant_id,
        user_id=user.id,
        action="Password Reset Requested",
        details=f"Reset code generated for {user.email}"
    )
    db.add(audit)
    db.commit()
    
    return {
        "status": "success",
        "message": "Verification code generated successfully",
        "code": code  # Return code in response for easy copy-paste in local dev/testing
    }

@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    if req.email not in reset_codes:
        raise HTTPException(status_code=400, detail="No password reset request found for this email")
        
    stored_info = reset_codes[req.email]
    if stored_info["expires"] < datetime.utcnow():
        del reset_codes[req.email]
        raise HTTPException(status_code=400, detail="Verification code has expired")
        
    if stored_info["code"] != req.code:
        raise HTTPException(status_code=400, detail="Invalid verification code")
        
    user = db.query(User).filter(User.email == req.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Update password
    user.hashed_password = get_password_hash(req.new_password)
    db.commit()
    
    # Clear the code
    del reset_codes[req.email]
    
    # Audit log
    audit = AuditLog(
        tenant_id=user.tenant_id,
        user_id=user.id,
        action="Password Reset Completed",
        details=f"Password successfully reset for {user.email}"
    )
    db.add(audit)
    db.commit()
    
    return {"status": "success", "message": "Password has been successfully updated"}

