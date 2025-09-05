import React from 'react';
import { Handle, Position } from 'reactflow';
import { Card, CardContent } from '@/components/ui/card';
import { MessageSquare } from 'lucide-react';

interface UserQueryNodeProps {
  data: {
    label: string;
    config: any;
  };
  isConnectable: boolean;
}

export default function UserQueryNode({ data, isConnectable }: UserQueryNodeProps) {
  return (
    <Card className="min-w-[200px] border-2 border-blue-400 bg-blue-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <MessageSquare className="w-5 h-5 text-blue-600" />
          <div className="font-medium text-blue-800">{data.label}</div>
        </div>
        <div className="text-sm text-blue-600">
          Entry point for user queries
        </div>
      </CardContent>
      
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="w-3 h-3 bg-blue-500 border-2 border-white"
      />
    </Card>
  );
}