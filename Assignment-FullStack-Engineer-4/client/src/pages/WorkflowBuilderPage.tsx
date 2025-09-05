import React, { useState } from 'react';
import { ReactFlowProvider } from 'reactflow';
import WorkflowBuilder from '@/components/WorkflowBuilder';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Settings, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function WorkflowBuilderPage() {
  const [currentWorkflow, setCurrentWorkflow] = useState<any>(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [chatResponse, setChatResponse] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState(false);
  const { toast } = useToast();

  const handleSaveWorkflow = async (workflow: any) => {
    try {
      // TODO: Implement API call to save workflow
      console.log('Saving workflow:', workflow);
      
      // Mock API response
      const savedWorkflow = { ...workflow, id: Date.now() };
      setCurrentWorkflow(savedWorkflow);
      
      toast({
        title: "Workflow Saved",
        description: `"${workflow.name}" has been saved successfully.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save workflow. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleExecuteWorkflow = async (workflowId: number, query: string) => {
    try {
      setIsExecuting(true);
      
      // TODO: Implement API call to execute workflow
      console.log('Executing workflow:', workflowId, 'with query:', query);
      
      // Mock execution - simulate delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockResponse = `Response for "${query}": This is a mock response from the workflow execution. In a real implementation, this would be processed through your configured nodes including knowledge base search and LLM generation.`;
      
      setChatResponse(mockResponse);
      
      toast({
        title: "Workflow Executed",
        description: "Your workflow has been executed successfully.",
      });
    } catch (error) {
      toast({
        title: "Execution Error",
        description: "Failed to execute workflow. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const createNewWorkflow = () => {
    setCurrentWorkflow(null);
    setShowBuilder(true);
  };

  if (showBuilder) {
    return (
      <ReactFlowProvider>
        <div className="h-screen">
          <WorkflowBuilder
            workflowId={currentWorkflow?.id}
            onSave={handleSaveWorkflow}
            onExecute={handleExecuteWorkflow}
          />
          <div className="absolute top-4 left-4 z-10">
            <Button
              onClick={() => setShowBuilder(false)}
              variant="outline"
              size="sm"
            >
              ← Back to Dashboard
            </Button>
          </div>
        </div>
      </ReactFlowProvider>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Workflow Builder</h1>
            <p className="text-gray-600 mt-2">Create and manage your AI workflows</p>
          </div>
          
          <Button onClick={createNewWorkflow} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Create New Workflow
          </Button>
        </div>

        {/* Current Workflow Card */}
        {currentWorkflow && (
          <div className="mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Current Workflow: {currentWorkflow.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600">{currentWorkflow.description}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Nodes: {currentWorkflow.nodes?.length || 0} | 
                      Connections: {currentWorkflow.edges?.length || 0}
                    </p>
                  </div>
                  <Button onClick={() => setShowBuilder(true)} variant="outline">
                    <Settings className="w-4 h-4 mr-2" />
                    Edit Workflow
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Chat Response Display */}
        {chatResponse && (
          <div className="mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Workflow Response
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-100 p-4 rounded-lg">
                  <p className="text-gray-800">{chatResponse}</p>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button 
                    onClick={() => setChatResponse('')} 
                    variant="outline" 
                    size="sm"
                  >
                    Clear Response
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Getting Started Guide */}
        {!currentWorkflow && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">1. Create Workflow</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Start by creating a new workflow with drag-and-drop nodes
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">2. Configure Nodes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Set up your User Query, Knowledge Base, LLM Engine, and Output nodes
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">3. Test & Execute</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Save your workflow and test it with different queries
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Loading Dialog */}
      <Dialog open={isExecuting} onOpenChange={() => {}}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Executing Workflow</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3">Processing your request...</span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}