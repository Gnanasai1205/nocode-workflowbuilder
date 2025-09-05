from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
import time
from ..models import Workflow, Node, Edge, ChatLog
from ..schemas import WorkflowCreate, WorkflowResponse, ChatResponse, WorkflowValidationResponse
from .llm_service import LLMService
from .document_service import DocumentService

class WorkflowService:
    
    def create_workflow(self, workflow_data: WorkflowCreate, db: Session) -> WorkflowResponse:
        """Create a new workflow with nodes and edges"""
        
        # Create workflow
        workflow = Workflow(
            name=workflow_data.name,
            description=workflow_data.description
        )
        db.add(workflow)
        db.commit()
        db.refresh(workflow)
        
        # Create nodes
        for node_data in workflow_data.nodes:
            node = Node(
                id=node_data.id,
                workflow_id=workflow.id,
                type=node_data.type,
                config=node_data.config,
                position_x=node_data.position_x,
                position_y=node_data.position_y
            )
            db.add(node)
        
        # Create edges
        for edge_data in workflow_data.edges:
            edge = Edge(
                id=edge_data.id,
                workflow_id=workflow.id,
                source_node_id=edge_data.source_node_id,
                target_node_id=edge_data.target_node_id
            )
            db.add(edge)
        
        db.commit()
        db.refresh(workflow)
        
        return WorkflowResponse.model_validate(workflow)
    
    def get_workflow(self, workflow_id: int, db: Session) -> Optional[WorkflowResponse]:
        """Retrieve workflow by ID"""
        workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
        if workflow:
            return WorkflowResponse.model_validate(workflow)
        return None
    
    def validate_workflow(self, workflow_id: int, db: Session) -> WorkflowValidationResponse:
        """Validate workflow structure"""
        workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
        
        if not workflow:
            return WorkflowValidationResponse(
                is_valid=False,
                errors=["Workflow not found"]
            )
        
        errors = []
        warnings = []
        
        # Check for required node types
        node_types = [node.type for node in workflow.nodes]
        
        if "user_query" not in node_types:
            errors.append("Workflow must have at least one User Query node")
        
        if "output" not in node_types:
            errors.append("Workflow must have at least one Output node")
        
        # Check for disconnected nodes
        edge_sources = {edge.source_node_id for edge in workflow.edges}
        edge_targets = {edge.target_node_id for edge in workflow.edges}
        all_node_ids = {node.id for node in workflow.nodes}
        
        for node_id in all_node_ids:
            if node_id not in edge_sources and node_id not in edge_targets:
                if len(all_node_ids) > 1:  # Single node workflows are ok
                    warnings.append(f"Node {node_id} is not connected to any other nodes")
        
        return WorkflowValidationResponse(
            is_valid=len(errors) == 0,
            errors=errors,
            warnings=warnings
        )
    
    async def execute_workflow(
        self, 
        workflow_id: int, 
        query: str, 
        db: Session,
        llm_service: LLMService,
        document_service: DocumentService
    ) -> ChatResponse:
        """Execute workflow with user query"""
        start_time = time.time()
        
        workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
        if not workflow:
            raise Exception("Workflow not found")
        
        # Build execution graph
        nodes_by_id = {node.id: node for node in workflow.nodes}
        
        # Find entry point (user_query node)
        user_query_nodes = [node for node in workflow.nodes if node.type == "user_query"]
        if not user_query_nodes:
            raise Exception("No user query node found")
        
        # Execute workflow step by step
        context_data = {"query": query}
        current_response = query
        
        # Traverse the workflow graph
        visited_nodes = set()
        response = await self._execute_node_chain(
            user_query_nodes[0], 
            context_data, 
            nodes_by_id, 
            workflow.edges,
            visited_nodes,
            llm_service,
            document_service
        )
        
        # Save chat log
        execution_time = int((time.time() - start_time) * 1000)
        chat_log = ChatLog(
            workflow_id=workflow_id,
            query=query,
            response=response,
            execution_time_ms=execution_time
        )
        db.add(chat_log)
        db.commit()
        
        return ChatResponse(
            response=response,
            execution_time_ms=execution_time,
            created_at=chat_log.created_at
        )
    
    async def _execute_node_chain(
        self, 
        current_node: Node, 
        context: Dict[str, Any],
        nodes_by_id: Dict[str, Node],
        edges: List[Edge],
        visited: set,
        llm_service: LLMService,
        document_service: DocumentService
    ) -> str:
        """Recursively execute nodes in the workflow"""
        
        if current_node.id in visited:
            return context.get("response", "")
        
        visited.add(current_node.id)
        
        # Execute current node based on type
        if current_node.type == "user_query":
            context["response"] = context["query"]
            
        elif current_node.type == "knowledge_base":
            # Search for relevant documents
            config = current_node.config or {}
            top_k = config.get("top_k", 5)
            collection_name = config.get("collection_name")
            
            if collection_name:
                relevant_docs = await document_service.search_knowledge_base(
                    context["query"], collection_name, top_k
                )
                context["knowledge_context"] = relevant_docs
            
        elif current_node.type == "llm_engine":
            # Generate LLM response
            config = current_node.config or {}
            custom_prompt = config.get("prompt")
            model = config.get("model", "gpt-3.5-turbo")
            
            knowledge_context = context.get("knowledge_context")
            response = await llm_service.generate_response(
                context["query"],
                context=knowledge_context,
                custom_prompt=custom_prompt,
                model=model
            )
            context["response"] = response
            
        elif current_node.type == "output":
            # Final output node
            return context.get("response", "No response generated")
        
        # Find next nodes
        next_edges = [edge for edge in edges if edge.source_node_id == current_node.id]
        
        if not next_edges:
            return context.get("response", "No response generated")
        
        # Execute next node (assuming linear flow for now)
        next_node_id = next_edges[0].target_node_id
        next_node = nodes_by_id.get(next_node_id)
        
        if next_node:
            return await self._execute_node_chain(
                next_node, context, nodes_by_id, edges, visited, llm_service, document_service
            )
        
        return context.get("response", "No response generated")
    
    def get_chat_history(self, workflow_id: Optional[int], db: Session) -> List[Dict[str, Any]]:
        """Get chat history for a workflow"""
        query = db.query(ChatLog)
        
        if workflow_id:
            query = query.filter(ChatLog.workflow_id == workflow_id)
        
        chat_logs = query.order_by(ChatLog.created_at.desc()).limit(50).all()
        
        return [
            {
                "id": log.id,
                "workflow_id": log.workflow_id,
                "query": log.query,
                "response": log.response,
                "execution_time_ms": log.execution_time_ms,
                "created_at": log.created_at
            }
            for log in chat_logs
        ]