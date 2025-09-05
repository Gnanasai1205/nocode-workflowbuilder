from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class Workflow(Base):
    __tablename__ = "workflows"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    nodes = relationship("Node", back_populates="workflow", cascade="all, delete-orphan")
    edges = relationship("Edge", back_populates="workflow", cascade="all, delete-orphan")
    chat_logs = relationship("ChatLog", back_populates="workflow", cascade="all, delete-orphan")

class Node(Base):
    __tablename__ = "nodes"
    
    id = Column(String(255), primary_key=True)  # React Flow node IDs
    workflow_id = Column(Integer, ForeignKey("workflows.id"), nullable=False)
    type = Column(String(50), nullable=False)  # user_query, knowledge_base, llm_engine, output
    config = Column(JSON)  # Store node configuration as JSON
    position_x = Column(Float, default=0)
    position_y = Column(Float, default=0)
    
    # Relationships
    workflow = relationship("Workflow", back_populates="nodes")

class Edge(Base):
    __tablename__ = "edges"
    
    id = Column(String(255), primary_key=True)  # React Flow edge IDs
    workflow_id = Column(Integer, ForeignKey("workflows.id"), nullable=False)
    source_node_id = Column(String(255), nullable=False)
    target_node_id = Column(String(255), nullable=False)
    
    # Relationships
    workflow = relationship("Workflow", back_populates="edges")

class Document(Base):
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    content = Column(Text)  # Extracted text content
    metadata = Column(JSON)  # Store document metadata
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())
    chroma_collection_id = Column(String(255))  # ChromaDB collection reference

class ChatLog(Base):
    __tablename__ = "chat_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    workflow_id = Column(Integer, ForeignKey("workflows.id"), nullable=False)
    query = Column(Text, nullable=False)
    response = Column(Text, nullable=False)
    execution_time_ms = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    workflow = relationship("Workflow", back_populates="chat_logs")