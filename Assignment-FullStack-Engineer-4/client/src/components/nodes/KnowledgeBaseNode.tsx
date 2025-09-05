import React from 'react';
import { Handle, Position } from 'reactflow';
import { Card, CardContent } from '@/components/ui/card';
import { Database } from 'lucide-react';

interface KnowledgeBaseNodeProps {
  data: {
    label: string;
    config: any;
  };
  isConnectable: boolean;
}

export default function KnowledgeBaseNode({ data, isConnectable }: KnowledgeBaseNodeProps) {
  const { config = {} } = data;
  const { collection_name, top_k = 5 } = config;

  return (
    <Card className="min-w-[200px] border-2 border-green-400 bg-green-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Database className="w-5 h-5 text-green-600" />
          <div className="font-medium text-green-800">{data.label}</div>
        </div>
        <div className="text-sm text-green-600 space-y-1">
          <div>Vector search & retrieval</div>
          {collection_name && (
            <div className="text-xs">Collection: {collection_name}</div>
          )}
          <div className="text-xs">Top-K: {top_k}</div>
        </div>
      </CardContent>
      
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="w-3 h-3 bg-green-500 border-2 border-white"
      />
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="w-3 h-3 bg-green-500 border-2 border-white"
      />
    </Card>
  );
}