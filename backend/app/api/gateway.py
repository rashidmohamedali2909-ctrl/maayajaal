from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import hashlib
import uuid
import secrets

from backend.app.db.session import get_db
from backend.app.db.models import APIKey, User, AuditLog
from backend.app.api.auth import get_current_user

router = APIRouter(prefix="/gateway", tags=["API Gateway"])

@router.get("/keys", response_model=List[Dict[str, Any]])
def list_keys(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    keys = db.query(APIKey).filter(APIKey.tenant_id == current_user.tenant_id).all()
    # Seed default key if empty
    if not keys:
        raw_key = f"sk_super_{secrets.token_hex(16)}"
        hashed = hashlib.sha256(raw_key.encode()).hexdigest()
        key_db = APIKey(
            tenant_id=current_user.tenant_id,
            key_prefix=raw_key[:12],
            key_hash=hashed,
            name="Default Production Gateway",
            role="Analyst",
            rate_limit=120,
            calls_today=342
        )
        db.add(key_db)
        db.commit()
        db.refresh(key_db)
        keys = [key_db]
        
    result = []
    for k in keys:
        result.append({
            "id": k.id,
            "name": k.name,
            "key_prefix": k.key_prefix,
            "role": k.role,
            "rate_limit": k.rate_limit,
            "calls_today": k.calls_today,
            "created_at": k.created_at
        })
    return result

@router.post("/keys")
def create_key(name: str, role: str = "Analyst", rate_limit: int = 60, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    raw_key = f"sk_super_{secrets.token_hex(16)}"
    hashed = hashlib.sha256(raw_key.encode()).hexdigest()
    
    key_db = APIKey(
        tenant_id=current_user.tenant_id,
        key_prefix=raw_key[:12],
        key_hash=hashed,
        name=name,
        role=role,
        rate_limit=rate_limit,
        calls_today=0
    )
    db.add(key_db)
    db.commit()
    db.refresh(key_db)
    
    # Audit log
    audit = AuditLog(
        tenant_id=current_user.tenant_id,
        user_id=current_user.id,
        action="API Key Created",
        details=f"Created gateway API key '{name}' with prefix {key_db.key_prefix}"
    )
    db.add(audit)
    db.commit()
    
    return {
        "status": "success",
        "api_key": raw_key, # Expose only once
        "key_id": key_db.id,
        "name": key_db.name
    }

@router.delete("/keys/{key_id}")
def delete_key(key_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    key = db.query(APIKey).filter(APIKey.id == key_id, APIKey.tenant_id == current_user.tenant_id).first()
    if not key:
        raise HTTPException(status_code=404, detail="API Key not found")
    db.delete(key)
    db.commit()
    return {"status": "success"}
