from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

# Node schemas
class NodeBase(BaseModel):
    id: str
    type: str = Field(..., pattern="^(user_query|knowledge_base|llm_engine|output)$")
    config: Dict[str, Any] = {}
    position_x: float = 0
    position_y: float = 0

class NodeCreate(NodeBase):
    pass

class NodeResponse(NodeBase):
    workflow_id: int
    
    class Config:
        from_attributes = True

# Edge schemas
class EdgeBase(BaseModel):
    id: str
    source_node_id: str
    target_node_id: str

class EdgeCreate(EdgeBase):
    pass

class EdgeResponse(EdgeBase):
    workflow_id: int
    
    class Config:
        from_attributes = True

# Workflow schemas
class WorkflowBase(BaseModel):
    name: str
    description: Optional[str] = None

class WorkflowCreate(WorkflowBase):
    nodes: List[NodeCreate] = []
    edges: List[EdgeCreate] = []

class WorkflowResponse(WorkflowBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    nodes: List[NodeResponse] = []
    edges: List[EdgeResponse] = []
    
    class Config:
        from_attributes = True

# Workflow execution schemas
class WorkflowExecuteRequest(BaseModel):
    query: str

class ChatResponse(BaseModel):
    response: str
    execution_time_ms: int
    created_at: datetime

# Validation schemas
class WorkflowValidationResponse(BaseModel):
    is_valid: bool
    errors: List[str] = []
    warnings: List[str] = []

# Document schemas
class DocumentResponse(BaseModel):
    id: int
    filename: str
    original_filename: str
    uploaded_at: datetime
    metadata: Dict[str, Any] = {}
    
    class Config:
        from_attributes = True