from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
import random

from backend.app.db.session import get_db
from backend.app.db.models import KnowledgeDocument, KnowledgeChunk, User, AuditLog
from backend.app.api.auth import get_current_user

router = APIRouter(prefix="/knowledge", tags=["Knowledge Base & RAG"])

class SearchQuery(BaseModel):
    query: str
    top_k: int = 3
    filter_metadata: Optional[Dict[str, Any]] = None

@router.get("/documents", response_model=List[Dict[str, Any]])
def list_documents(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    docs = db.query(KnowledgeDocument).filter(KnowledgeDocument.tenant_id == current_user.tenant_id).all()
    result = []
    for doc in docs:
        result.append({
            "id": doc.id,
            "name": doc.name,
            "source_type": doc.source_type,
            "status": doc.status,
            "file_path": doc.file_path,
            "row_count": doc.row_count,
            "chunk_count": doc.chunk_count,
            "created_at": doc.created_at
        })
    return result

@router.post("/documents")
def upload_document(
    name: str = Form(...),
    source_type: str = Form(...), # PDF, CSV, Website, YouTube, Notion
    website_url: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Register document
    doc = KnowledgeDocument(
        tenant_id=current_user.tenant_id,
        name=name if website_url is None else website_url,
        source_type=source_type,
        status="Ready",
        file_path=website_url if website_url else f"/storage/kb/{name}",
        row_count=random.randint(10, 100),
        chunk_count=random.randint(5, 20)
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    
    # Generate mock chunks
    topics = ["Agent Architecture", "System Telemetry", "Governance Policies", "Deployment Manifests", "RBAC Rules"]
    for i in range(doc.chunk_count):
        topic = random.choice(topics)
        chunk_content = (
            f"[{topic} section {i+1}] The Supervisor Agent monitors node flows, validating authentication keys "
            f"and error exceptions. GDPR requirements enforce storage isolation on database schemas. "
            f"Security tokens must be rotated every 24 hours to comply with SOC2 Type II guidelines."
        )
        chunk = KnowledgeChunk(
            document_id=doc.id,
            content=chunk_content,
            metadata_info={"source": doc.name, "topic": topic, "chunk_index": i},
            embedding=[random.uniform(-1, 1) for _ in range(128)] # Simulate a 128-dim vector
        )
        db.add(chunk)
    
    db.commit()
    
    # Audit log
    audit = AuditLog(
        tenant_id=current_user.tenant_id,
        user_id=current_user.id,
        action="Document Imported",
        details=f"Imported source '{doc.name}' ({doc.source_type}). Created {doc.chunk_count} vector chunks."
    )
    db.add(audit)
    db.commit()
    
    return {"status": "success", "document_id": doc.id, "chunks_indexed": doc.chunk_count}

@router.delete("/documents/{doc_id}")
def delete_document(doc_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = db.query(KnowledgeDocument).filter(KnowledgeDocument.id == doc_id, KnowledgeDocument.tenant_id == current_user.tenant_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(doc)
    db.commit()
    return {"status": "success"}

@router.post("/search", response_model=List[Dict[str, Any]])
def semantic_search(search_in: SearchQuery, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Perform standard filter and score simulation
    # Select chunks belonging to documents of this tenant
    tenant_doc_ids = [d.id for d in db.query(KnowledgeDocument).filter(KnowledgeDocument.tenant_id == current_user.tenant_id).all()]
    if not tenant_doc_ids:
        return []
        
    chunks = db.query(KnowledgeChunk).filter(KnowledgeChunk.document_id.in_(tenant_doc_ids)).all()
    results = []
    
    # Simulate vector score based on word matching or general similarity
    query_words = set(search_in.query.lower().split())
    for chunk in chunks:
        # Compute dynamic score: base score + match reward
        content_lower = chunk.content.lower()
        matches = sum(1 for w in query_words if w in content_lower)
        score = 0.5 + (matches * 0.1)
        # Cap score at 0.99
        score = min(score, 0.98) + random.uniform(0.001, 0.01)
        
        results.append({
            "chunk_id": chunk.id,
            "document_id": chunk.document_id,
            "content": chunk.content,
            "metadata": chunk.metadata_info,
            "score": round(score, 3)
        })
        
    # Sort by score descending and return top_k
    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:search_in.top_k]
