import pymupdf
import chromadb
from sqlalchemy.orm import Session
from fastapi import UploadFile
from typing import List
import os
import uuid
from ..models import Document
from .embedding_service import EmbeddingService

class DocumentService:
    def __init__(self):
        self.chroma_client = chromadb.Client()
        self.embedding_service = EmbeddingService()
        
    async def process_document(self, file: UploadFile, db: Session) -> Document:
        """Process uploaded PDF: extract text, chunk, embed, and store"""
        
        # Save uploaded file temporarily
        file_id = str(uuid.uuid4())
        temp_path = f"/tmp/{file_id}_{file.filename}"
        
        with open(temp_path, "wb") as f:
            content = await file.read()
            f.write(content)
        
        try:
            # Extract text from PDF
            text_content = self._extract_text_from_pdf(temp_path)
            
            # Chunk the text
            chunks = self._chunk_text(text_content)
            
            # Create ChromaDB collection for this document
            collection_name = f"doc_{file_id}"
            collection = self.chroma_client.create_collection(name=collection_name)
            
            # Generate embeddings and store in ChromaDB
            embeddings = await self.embedding_service.embed_texts(chunks)
            
            # Store in ChromaDB
            collection.add(
                embeddings=embeddings,
                documents=chunks,
                ids=[f"chunk_{i}" for i in range(len(chunks))]
            )
            
            # Save document record to database
            document = Document(
                filename=file_id,
                original_filename=file.filename,
                content=text_content,
                metadata={"chunks_count": len(chunks)},
                chroma_collection_id=collection_name
            )
            
            db.add(document)
            db.commit()
            db.refresh(document)
            
            return document
            
        finally:
            # Clean up temporary file
            if os.path.exists(temp_path):
                os.remove(temp_path)
    
    def _extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF using PyMuPDF"""
        doc = pymupdf.open(file_path)
        text = ""
        for page_num in range(doc.page_count):
            page = doc[page_num]
            text += page.get_text()
        doc.close()
        return text
    
    def _chunk_text(self, text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
        """Split text into overlapping chunks"""
        chunks = []
        start = 0
        
        while start < len(text):
            end = start + chunk_size
            chunk = text[start:end]
            chunks.append(chunk)
            start = end - overlap
            
        return chunks
    
    async def search_knowledge_base(self, query: str, collection_name: str, top_k: int = 5) -> List[str]:
        """Search ChromaDB for relevant document chunks"""
        try:
            collection = self.chroma_client.get_collection(collection_name)
            
            # Generate embedding for the query
            query_embedding = await self.embedding_service.embed_text(query)
            
            # Search for similar chunks
            results = collection.query(
                query_embeddings=[query_embedding],
                n_results=top_k
            )
            
            return results['documents'][0] if results['documents'] else []
            
        except Exception as e:
            print(f"Error searching knowledge base: {e}")
            return []