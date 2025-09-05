from fastapi import FastAPI, HTTPException, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import os
from typing import List, Optional
import uvicorn

from .database import get_db, engine
from .models import Base, Workflow, Node, Edge, Document, ChatLog
from .services.document_service import DocumentService
from .services.workflow_service import WorkflowService
from .services.llm_service import LLMService
from .schemas import (
    WorkflowCreate, WorkflowResponse, NodeCreate, EdgeCreate,
    WorkflowExecuteRequest, ChatResponse, WorkflowValidationResponse
)

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Workflow Builder API", version="1.0.0")

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000", "http://0.0.0.0:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
document_service = DocumentService()
workflow_service = WorkflowService()
llm_service = LLMService()

@app.post("/upload_document")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Upload and process a PDF document for embedding storage"""
    try:
        result = await document_service.process_document(file, db)
        return {"message": "Document processed successfully", "document_id": result.id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/workflows", response_model=WorkflowResponse)
async def create_workflow(
    workflow: WorkflowCreate,
    db: Session = Depends(get_db)
):
    """Save workflow definition"""
    return workflow_service.create_workflow(workflow, db)

@app.get("/workflows/{workflow_id}", response_model=WorkflowResponse)
async def get_workflow(workflow_id: int, db: Session = Depends(get_db)):
    """Retrieve workflow by ID"""
    workflow = workflow_service.get_workflow(workflow_id, db)
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return workflow

@app.post("/workflows/{workflow_id}/validate", response_model=WorkflowValidationResponse)
async def validate_workflow(workflow_id: int, db: Session = Depends(get_db)):
    """Validate workflow structure"""
    return workflow_service.validate_workflow(workflow_id, db)

@app.post("/workflows/{workflow_id}/execute", response_model=ChatResponse)
async def execute_workflow(
    workflow_id: int,
    request: WorkflowExecuteRequest,
    db: Session = Depends(get_db)
):
    """Execute workflow with user query"""
    try:
        response = await workflow_service.execute_workflow(
            workflow_id, request.query, db, llm_service, document_service
        )
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/chats")
async def get_chat_history(
    workflow_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Fetch chat history"""
    return workflow_service.get_chat_history(workflow_id, db)

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)