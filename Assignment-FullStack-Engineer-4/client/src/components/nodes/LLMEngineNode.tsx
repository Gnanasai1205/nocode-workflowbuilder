import React from 'react';
import { Handle, Position } from 'reactflow';
import { Card, CardContent } from '@/components/ui/card';
import { Brain } from 'lucide-react';

interface LLMEngineNodeProps {
  data: {
    label: string;
    config: any;
  };
  isConnectable: boolean;
}

export default function LLMEngineNode({ data, isConnectable }: LLMEngineNodeProps) {
  const { config = {} } = data;
  const { model = 'gpt-3.5-turbo', prompt } = config;

  return (
    <Card className="min-w-[200px] border-2 border-purple-400 bg-purple-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-5 h-5 text-purple-600" />
          <div className="font-medium text-purple-800">{data.label}</div>
        </div>
        <div className="text-sm text-purple-600 space-y-1">
          <div>AI text generation</div>
          <div className="text-xs">Model: {model}</div>
          {prompt && (
            <div className="text-xs truncate">
              Prompt: {prompt.substring(0, 30)}...
            </div>
          )}
        </div>
      </CardContent>
      
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="w-3 h-3 bg-purple-500 border-2 border-white"
      />
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="w-3 h-3 bg-purple-500 border-2 border-white"
      />
    </Card>
  );
}