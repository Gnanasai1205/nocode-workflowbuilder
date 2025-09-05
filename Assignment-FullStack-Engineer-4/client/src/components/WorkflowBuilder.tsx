import React, { useCallback, useState, useRef } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Connection,
  ReactFlowProvider,
  ReactFlowInstance,
} from 'reactflow';
import 'reactflow/dist/style.css';

import UserQueryNode from './nodes/UserQueryNode';
import KnowledgeBaseNode from './nodes/KnowledgeBaseNode';
import LLMEngineNode from './nodes/LLMEngineNode';
import OutputNode from './nodes/OutputNode';
import NodeConfigPanel from './NodeConfigPanel';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Save, Play, FileText } from 'lucide-react';

const nodeTypes = {
  userQuery: UserQueryNode,
  knowledgeBase: KnowledgeBaseNode,
  llmEngine: LLMEngineNode,
  output: OutputNode,
};

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'userQuery',
    position: { x: 100, y: 100 },
    data: { label: 'User Query', config: {} },
  },
];

const initialEdges: Edge[] = [];

interface WorkflowBuilderProps {
  workflowId?: number;
  onSave?: (workflow: any) => void;
  onExecute?: (workflowId: number, query: string) => void;
}

export default function WorkflowBuilder({ workflowId, onSave, onExecute }: WorkflowBuilderProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [workflowName, setWorkflowName] = useState('My Workflow');
  const [chatQuery, setChatQuery] = useState('');
  const [showChat, setShowChat] = useState(false);
  
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const addNode = useCallback(
    (type: string) => {
      if (!reactFlowInstance) return;

      const newNode: Node = {
        id: `${Date.now()}`,
        type,
        position: reactFlowInstance.project({
          x: Math.random() * 400 + 100,
          y: Math.random() * 400 + 100,
        }),
        data: { 
          label: type.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
          config: {} 
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const updateNodeConfig = useCallback((nodeId: string, config: any) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, config } }
          : node
      )
    );
  }, [setNodes]);

  const saveWorkflow = useCallback(() => {
    const workflow = {
      name: workflowName,
      description: 'Workflow created with visual builder',
      nodes: nodes.map(node => ({
        id: node.id,
        type: node.type || 'userQuery',
        config: node.data.config || {},
        position_x: node.position.x,
        position_y: node.position.y,
      })),
      edges: edges.map(edge => ({
        id: edge.id,
        source_node_id: edge.source,
        target_node_id: edge.target,
      })),
    };

    if (onSave) {
      onSave(workflow);
    }
  }, [nodes, edges, workflowName, onSave]);

  const validateWorkflow = useCallback(() => {
    const nodeTypes = nodes.map(node => node.type);
    const hasUserQuery = nodeTypes.includes('userQuery');
    const hasOutput = nodeTypes.includes('output');
    
    if (!hasUserQuery) {
      alert('Workflow must have at least one User Query node');
      return false;
    }
    
    if (!hasOutput) {
      alert('Workflow must have at least one Output node');
      return false;
    }
    
    return true;
  }, [nodes]);

  const executeWorkflow = useCallback(() => {
    if (!validateWorkflow()) return;
    
    if (!chatQuery.trim()) {
      alert('Please enter a query to execute');
      return;
    }
    
    if (workflowId && onExecute) {
      onExecute(workflowId, chatQuery);
    }
  }, [validateWorkflow, chatQuery, workflowId, onExecute]);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-800">Workflow Builder</h1>
          <input
            type="text"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Workflow name"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Button onClick={() => setShowChat(!showChat)} variant="outline" size="sm">
            <FileText className="w-4 h-4 mr-2" />
            Chat
          </Button>
          <Button onClick={saveWorkflow} variant="outline" size="sm">
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 p-4 space-y-4">
          <div>
            <h3 className="text-lg font-medium text-gray-800 mb-3">Node Types</h3>
            <div className="space-y-2">
              <Button
                onClick={() => addNode('userQuery')}
                variant="outline"
                size="sm"
                className="w-full justify-start"
              >
                <Plus className="w-4 h-4 mr-2" />
                User Query
              </Button>
              <Button
                onClick={() => addNode('knowledgeBase')}
                variant="outline"
                size="sm"
                className="w-full justify-start"
              >
                <Plus className="w-4 h-4 mr-2" />
                Knowledge Base
              </Button>
              <Button
                onClick={() => addNode('llmEngine')}
                variant="outline"
                size="sm"
                className="w-full justify-start"
              >
                <Plus className="w-4 h-4 mr-2" />
                LLM Engine
              </Button>
              <Button
                onClick={() => addNode('output')}
                variant="outline"
                size="sm"
                className="w-full justify-start"
              >
                <Plus className="w-4 h-4 mr-2" />
                Output
              </Button>
            </div>
          </div>

          {/* Node Configuration Panel */}
          {selectedNode && (
            <NodeConfigPanel
              node={selectedNode}
              onConfigChange={(config) => updateNodeConfig(selectedNode.id, config)}
            />
          )}
        </div>

        {/* Main Canvas */}
        <div className="flex-1 relative">
          <div ref={reactFlowWrapper} className="w-full h-full">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onInit={setReactFlowInstance}
              onNodeClick={onNodeClick}
              onPaneClick={onPaneClick}
              nodeTypes={nodeTypes}
              fitView
              attributionPosition="top-right"
            >
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </div>
        </div>

        {/* Chat Panel */}
        {showChat && (
          <div className="w-80 bg-white border-l border-gray-200 p-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Test Workflow</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter your query:
                  </label>
                  <textarea
                    value={chatQuery}
                    onChange={(e) => setChatQuery(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="What would you like to ask?"
                  />
                </div>
                <Button 
                  onClick={executeWorkflow} 
                  className="w-full"
                  disabled={!workflowId}
                >
                  <Play className="w-4 h-4 mr-2" />
                  Execute Workflow
                </Button>
                {!workflowId && (
                  <p className="text-sm text-gray-500">Save workflow first to enable execution</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}